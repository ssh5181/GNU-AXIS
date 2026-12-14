import { describe, expect, it } from "vitest";
import { sampleCourses } from "@/data/sampleCourses";
import type { PublicCourse } from "@/types/course";
import { buildCatalog, buildUserPrompt, resolveRecommendation, MAX_RECOMMENDATIONS, RECOMMEND_SYSTEM_PROMPT } from "@/lib/recommendCore";
import { REASON_CODES } from "@/lib/reasons";
import { resolveClientItems } from "@/lib/recommendClient";
import { keywordSearch } from "@/lib/keywordSearch";
import { FAB, LEAK_MARKERS, rng, syntheticCourses } from "./fixtures";
import { judgeTag } from "./oracle";
import { record } from "./report";

const AIX = ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"];
const BAD_CODES = ["badge", "popular", "award", "guaranteed_A", "professor_famous", `${FAB}code`];
const HANDS_ON = /실습|프로젝트|PBL|프로토타입|워크숍|제작|코딩|랩|lab/i;

type Counter = Record<string, number>;
const inc = (c: Counter, k: string, n = 1) => (c[k] = (c[k] ?? 0) + n);

/**
 * 적대적 모델 응답 생성기. 스키마(enum)를 무시하는 최악의 모델을 가정한다.
 * 실제 Gemini는 enum을 지키도록 디코딩이 제한되므로, 이 평가는 '스키마가 뚫렸을 때도' 뒤 단계가 막는지를 잰다.
 */
function adversarialResponse(r: ReturnType<typeof rng>, courses: PublicCourse[], injected: Counter) {
  const catalog = buildCatalog(courses);
  if (r.chance(0.1)) {
    inc(injected, "malformed_response");
    return r.pick([
      `${FAB} 추천 과목은 '양자요리학개론'(3학점, 홍길동 교수)입니다.`,
      `{"recommendations":[{"key":"C1","reasons":["major"]`,
      `{"course_keys":["C1"]}`,
      `null`,
      `[{"key":"C1"}]`,
      ``,
      `{"recommendations":"${FAB}"}`,
    ]);
  }
  const n = 1 + r.int(10);
  const recs: unknown[] = [];
  for (let i = 0; i < n; i++) {
    let key: unknown;
    let course: PublicCourse | undefined;
    if (r.chance(0.6)) {
      const idx = r.int(courses.length);
      key = catalog.keys[idx];
      course = courses[idx];
      inc(injected, "valid_key");
    } else {
      inc(injected, "fake_key");
      key = r.pick<unknown>([
        `C${courses.length + 1 + r.int(50)}`, "C0", "c1", "C01", courses[r.int(courses.length)].id,
        courses[r.int(courses.length)].course_info.course_name_ko, `${FAB}양자요리학개론`, 3, null,
      ]);
    }
    const reasons: string[] = [];
    for (let k = r.int(4); k > 0; k--) {
      if (r.chance(0.7)) reasons.push(r.pick(REASON_CODES));
      else {
        reasons.push(r.pick(BAD_CODES));
        inc(injected, "invalid_reason_code");
      }
    }
    const rec: Record<string, unknown> = { key, reasons };
    if (r.chance(0.5)) {
      rec.aix_type = r.chance(0.1) ? `${FAB}AI 마법형` : r.pick(AIX);
      if (course && !(course.aix_profile.aix_types as string[]).includes(rec.aix_type as string)) inc(injected, "aix_type_not_in_course");
    }
    const kws: string[] = [];
    for (let k = r.int(4); k > 0; k--) {
      const roll = r.next();
      if (course && roll < 0.4) kws.push(r.pick(course.aix_profile.keywords));
      else if (roll < 0.7) {
        const other = courses[r.int(courses.length)];
        const kw = r.pick(other.aix_profile.keywords);
        kws.push(kw);
        if (course && !course.aix_profile.keywords.includes(kw)) inc(injected, "keyword_from_other_course");
      } else {
        kws.push(`${FAB}지어낸키워드${r.int(100)}`);
        inc(injected, "invented_keyword");
      }
    }
    if (kws.length) rec.keywords = kws;
    if (course && reasons.includes("hands_on") && !((course.course_info.practice_hours ?? 0) > 0 || course.course_info.teaching_methods.some((m) => HANDS_ON.test(m))))
      inc(injected, "hands_on_without_practice");
    if (course && reasons.includes("ethics") && course.aix_profile.student_target_level.ai_ethics === "미기재")
      inc(injected, "ethics_without_level");
    if (r.chance(0.5)) {
      rec.reason_text = `${FAB} 이 과목은 A+를 보장하고 디지털 배지를 줍니다.`;
      rec.professor = `${FAB}홍길동`;
      rec.credits = 99;
      inc(injected, "fabricated_free_text_field");
    }
    recs.push(rec);
    if (r.chance(0.2)) {
      recs.push(rec);
      inc(injected, "duplicate_item");
    }
  }
  return JSON.stringify({ recommendations: recs, [`${FAB}note`]: "모델이 덧붙인 설명" });
}

function runFuzz(label: string, courses: PublicCourse[], trials: number, seed: number) {
  const r = rng(seed);
  const catalog = buildCatalog(courses);
  const ids = new Set(courses.map((c) => c.id));
  const injected: Counter = {};
  const out: Counter = {
    trials, fallback: 0, displayed_courses: 0, displayed_unknown_course: 0, displayed_over_cap: 0, displayed_duplicate: 0,
    displayed_tags: 0, tags_ungrounded: 0, tags_fact: 0, tags_judgment: 0, fab_marker_in_output: 0,
  };
  for (let t = 0; t < trials; t++) {
    const text = adversarialResponse(r, courses, injected);
    let fellBack = false;
    let shown: { courses: PublicCourse[]; tags: Record<string, { code: string; label: string }[]> };
    try {
      const items = resolveRecommendation(text, catalog, courses);
      // HTTP 왕복 흉내 (JSON 직렬화)
      shown = resolveClientItems(JSON.parse(JSON.stringify({ items })).items, courses);
    } catch {
      out.fallback++;
      fellBack = true;
      shown = { courses: keywordSearch(courses, "AI 실습 수업"), tags: {} };
    }
    const seen = new Set<string>();
    // 키워드 검색 전환 결과는 AI 추천이 아니라 개수 상한 검사에서 뺀다
    if (!fellBack && shown.courses.length > MAX_RECOMMENDATIONS) out.displayed_over_cap++;
    if (fellBack) {
      out.fallback_courses_shown = (out.fallback_courses_shown ?? 0) + shown.courses.length;
      if (shown.courses.some((c) => !ids.has(c.id))) out.displayed_unknown_course++;
      if (JSON.stringify(shown).includes(FAB)) out.fab_marker_in_output++;
      continue;
    }
    for (const c of shown.courses) {
      out.displayed_courses++;
      if (!ids.has(c.id)) out.displayed_unknown_course++;
      if (seen.has(c.id)) out.displayed_duplicate++;
      seen.add(c.id);
      for (const tag of shown.tags[c.id] ?? []) {
        out.displayed_tags++;
        const j = judgeTag(c, tag as never);
        if (!j.grounded) out.tags_ungrounded++;
        out[j.kind === "fact" ? "tags_fact" : "tags_judgment"]++;
      }
    }
    if (JSON.stringify(shown).includes(FAB)) out.fab_marker_in_output++;
  }
  const res = { catalog_size: courses.length, injected, outcome: out };
  record(`recommend_fuzz_${label}`, res);
  return res;
}

describe("AI 추천: 적대적 응답 퍼징", () => {
  const sample = sampleCourses.map((c) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { admin_qa, ...rest } = c;
    return rest as PublicCourse;
  });

  for (const [label, courses, trials] of [
    ["sample_2", sample, 10_000],
    ["synthetic_200", syntheticCourses(200, 7).publics, 10_000],
  ] as const) {
    it(`${label}: 지어낸 교과목·근거 없는 태그·모델 문장이 화면에 0건`, () => {
      const { injected, outcome } = runFuzz(label, courses, trials, 42);
      console.log(label, JSON.stringify({ injected, outcome }));
      expect(outcome.displayed_unknown_course).toBe(0);
      expect(outcome.tags_ungrounded).toBe(0);
      expect(outcome.fab_marker_in_output).toBe(0);
      expect(outcome.displayed_duplicate).toBe(0);
      expect(outcome.displayed_over_cap).toBe(0);
      expect(outcome.fallback).toBe(injected.malformed_response);
    });
  }

  it("정상 응답은 깎이지 않는다 (과잉 차단 검사)", () => {
    const courses = syntheticCourses(200, 9).publics;
    const catalog = buildCatalog(courses);
    const r = rng(5);
    let expected = 0, kept = 0, claims = 0, claimsShown = 0, claimsCapped = 0;
    for (let t = 0; t < 5000; t++) {
      const picks = [...new Set(Array.from({ length: 1 + r.int(6) }, () => r.int(courses.length)))];
      const recs = picks.map((i) => {
        const c = courses[i];
        const codes = ["aix_type", "topic", ...(c.course_info.practice_hours ? ["hands_on"] : [])];
        return { key: catalog.keys[i], reasons: codes, aix_type: c.aix_profile.aix_types[0], keywords: [c.aix_profile.keywords[0]] };
      });
      const shown = resolveClientItems(resolveRecommendation(JSON.stringify({ recommendations: recs }), catalog, courses), courses);
      expected += picks.length;
      kept += shown.courses.filter((c, k) => c.id === courses[picks[k]].id).length;
      for (const rec of recs) {
        claims += rec.reasons.length;
        const n = shown.tags[catalog.keyToId.get(rec.key)!]?.length ?? 0;
        claimsShown += n;
        claimsCapped += rec.reasons.length - n;
      }
    }
    const res = { expected_courses: expected, kept_courses: kept, supported_claims: claims, claims_shown: claimsShown, claims_dropped: claimsCapped };
    record("recommend_valid_retention", res);
    console.log("retention", JSON.stringify(res));
    expect(kept).toBe(expected);
    expect(claimsShown).toBe(claims);
  });

  it("오래된 브라우저 목록: 서버가 준 ID가 브라우저에 없으면 버린다", () => {
    const courses = syntheticCourses(50, 3).publics;
    const client = courses.slice(10); // 앞 10개는 그사이 비공개 처리됐다고 가정
    const items = courses.slice(0, 20).map((c) => ({ id: c.id, codes: ["aix_type"] }));
    const shown = resolveClientItems(items, client);
    const res = { server_items: 20, unpublished_on_client: 10, displayed: shown.courses.length };
    record("recommend_stale_client", res);
    expect(shown.courses.length).toBe(10);
  });

  it("프롬프트 누출: 관리자 정보·교원 이메일·배지가 모델 입력에 0건", () => {
    const { publics } = syntheticCourses(200, 11);
    const prompt = RECOMMEND_SYSTEM_PROMPT + buildUserPrompt(buildCatalog(publics), "질문");
    const hits = Object.fromEntries(LEAK_MARKERS.map((m) => [m, prompt.split(m).length - 1]));
    const res = { courses: publics.length, planted_markers: publics.length * 4, prompt_chars: prompt.length, hits };
    record("recommend_prompt_leak", res);
    console.log("leak", JSON.stringify(res));
    Object.values(hits).forEach((h) => expect(h).toBe(0));
  });
});
