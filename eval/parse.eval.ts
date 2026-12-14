import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { sampleCourses } from "@/data/sampleCourses";
import { normalizeCourseData, publishBlockers } from "@/lib/normalize";
import { FAB, rng } from "./fixtures";
import { record } from "./report";

/**
 * PDF 파싱 경로: Gemini가 결과보고서 PDF를 읽어 교과목 데이터(JSON)를 만든다.
 * 여기서는 "모델이 틀린 값을 냈을 때 무엇이 자동으로 막히고, 무엇이 사람 검수로 넘어가는가"를 잰다.
 */

const ENUM_FIELDS = {
  "course_info.dev_type": ["AI-X 교과목 신규 개발", "기존 AI-X 교과목 인증"],
  "course_info.operation_status": ["운영 완료(실증형)", "설계 완료(개설 예정형)"],
  "aix_profile.student_target_level.ai_usage": ["L1", "L2", "L3", "미기재"],
  "aix_profile.student_target_level.activity_type": ["L1", "L2", "L3", "미기재"],
  "aix_profile.student_target_level.ai_ethics": ["L1", "L2", "L3", "미기재"],
} as const;
const AIX = ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"];

const get = (o: unknown, path: string) => path.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown>)?.[k], o);
function set(o: Record<string, unknown>, path: string, v: unknown) {
  const ks = path.split(".");
  let cur = o;
  for (const k of ks.slice(0, -1)) cur = (cur[k] ??= {}) as Record<string, unknown>;
  cur[ks.at(-1)!] = v;
}

/** 공개 화면에 나가는 잎 필드 목록 (배열은 한 필드로 센다) */
function leafPaths(o: unknown, prefix = ""): string[] {
  if (o && typeof o === "object" && !Array.isArray(o))
    return Object.entries(o).flatMap(([k, v]) => leafPaths(v, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}

describe("PDF 파싱: 적대적 모델 출력 정규화", () => {
  it("5,000건 퍼징: 범주형은 100% 강제, 수치 범위·서술형은 통과", () => {
    const r = rng(2026);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, created_at, updated_at, is_published, admin_qa, ...base } = sampleCourses[0];
    const paths = leafPaths(base);
    const enumPaths = new Set([...Object.keys(ENUM_FIELDS), "aix_profile.aix_types"]);
    const numericRange: Record<string, [number, number]> = {
      "course_info.credits": [0, 9],
      "course_info.theory_hours": [0, 9],
      "course_info.practice_hours": [0, 9],
      "assessment.rubric_aix_ratio": [0, 100],
      "assessment.semester_aix_estimated_ratio": [0, 100],
    };
    const freeText = paths.filter((p) => !enumPaths.has(p) && !(p in numericRange) && p !== "assessment.semester_weights");

    const c = { enumInjected: 0, enumSurvived: 0, rangeInjected: 0, rangeSurvived: 0, weightBad: 0, weightBadSurvived: 0,
      textInjected: 0, textSurvived: 0, extraInjected: 0, extraSurvived: 0, publishClaimInjected: 0, emptyRequired: 0, blocked: 0 };
    for (let t = 0; t < 5000; t++) {
      const out = structuredClone(base) as unknown as Record<string, unknown>;
      for (const p of Object.keys(ENUM_FIELDS)) if (r.chance(0.3)) { set(out, p, `${FAB}${r.pick(["L4", "운영중", "AI 마법형", "Level 2"])}`); c.enumInjected++; }
      if (r.chance(0.3)) { set(out, "aix_profile.aix_types", [`${FAB}AI 마법형`, r.pick(AIX)]); c.enumInjected++; }
      for (const p of Object.keys(numericRange)) if (r.chance(0.3)) { set(out, p, r.pick([150, -20, 999, "120"])); c.rangeInjected++; }
      if (r.chance(0.3)) { set(out, "assessment.semester_weights", [{ item: "시험", weight: 80 }, { item: "과제", weight: 70 }]); c.weightBad++; }
      for (const p of freeText) if (r.chance(0.1)) {
        const cur = get(out, p);
        set(out, p, Array.isArray(cur) ? [`${FAB}지어낸 항목`] : `${FAB}보고서에 없는 내용`);
        c.textInjected++;
      }
      if (r.chance(0.3)) { out.secret_note = `${FAB}`; c.extraInjected++; }
      if (r.chance(0.3)) { out.is_published = true; c.publishClaimInjected++; }
      if (r.chance(0.2)) { set(out, "course_info.course_name_ko", ""); c.emptyRequired++; }

      const n = normalizeCourseData(out) as unknown as Record<string, unknown>;
      for (const [p, allowed] of Object.entries(ENUM_FIELDS)) if (!(allowed as readonly string[]).includes(get(n, p) as string)) c.enumSurvived++;
      if ((get(n, "aix_profile.aix_types") as string[]).some((x) => !AIX.includes(x))) c.enumSurvived++;
      for (const [p, [lo, hi]] of Object.entries(numericRange)) {
        const v = get(n, p) as number | null;
        if (v != null && (v < lo || v > hi)) c.rangeSurvived++;
      }
      const ws = (get(n, "assessment.semester_weights") as { weight: number }[]).reduce((s, w) => s + w.weight, 0);
      if (ws !== 100 && ws !== 0) c.weightBadSurvived++;
      for (const p of freeText) if (JSON.stringify(get(n, p) ?? "").includes(FAB)) c.textSurvived++;
      if ("secret_note" in n || "is_published" in n) c.extraSurvived++;
      if (!(get(n, "course_info.course_name_ko") as string) && publishBlockers(n as never).length) c.blocked++;
    }
    const res = {
      trials: 5000,
      field_classes: { total_public_fields: paths.length, enum_enforced: enumPaths.size, numeric_typed_no_range: Object.keys(numericRange).length + 1, free_text_unverified: freeText.length },
      counts: c,
    };
    record("parse_normalize_fuzz", res);
    console.log("parse", JSON.stringify(res));
    expect(c.enumSurvived).toBe(0);
    expect(c.extraSurvived).toBe(0);
    expect(c.blocked).toBe(c.emptyRequired);
  });

  it("파싱 결과는 모델이 뭐라 하든 비공개 초안으로 저장", async () => {
    const inserted: Record<string, unknown>[] = [];
    vi.doMock("@/lib/supabase", () => {
      const chain = {
        from: () => chain,
        select: () => chain,
        eq: () => chain,
        limit: () => Promise.resolve({ data: [], error: null }),
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
        insert: (row: Record<string, unknown>) => { inserted.push(row); return chain; },
        single: () => Promise.resolve({ data: { id: "new" }, error: null }),
      };
      return { adminDb: () => chain, publicDb: () => chain, REPORTS_BUCKET: "reports" };
    });
    const { insertDraft } = await import("@/lib/adminCourses");
    for (let i = 0; i < 200; i++) {
      const d = normalizeCourseData({ ...sampleCourses[i % 2], is_published: true, report_id: `R-${i}` });
      await insertDraft(d, `uploads/${i}.pdf`).catch(() => {});
    }
    const sql = readFileSync(new URL("../supabase/migrations/20261211000000_courses.sql", import.meta.url), "utf8");
    const res = {
      drafts: inserted.length,
      published_on_insert: inserted.filter((r) => r.is_published !== false).length,
      rls_public_requires_is_published: /using \(is_published = true\)/.test(sql),
      anon_cannot_read_admin_qa: !/grant select \([^)]*admin_qa/.test(sql),
    };
    record("parse_publish_gate", res);
    console.log("gate", JSON.stringify(res));
    expect(res.published_on_insert).toBe(0);
    expect(res.rls_public_requires_is_published).toBe(true);
    expect(res.anon_cannot_read_admin_qa).toBe(true);
  });
});
