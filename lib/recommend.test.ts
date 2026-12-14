import { describe, expect, it } from "vitest";
import { sampleCourses } from "@/data/sampleCourses";
import { toPublicForTest } from "./recommend.testutils";
import {
  MAX_QUERY_LENGTH,
  MAX_RECOMMENDATIONS,
  buildCatalog,
  buildUserPrompt,
  recommendSchema,
  resolveRecommendation,
  sanitizeQuery,
} from "./recommendCore";
import { keywordSearch, tokenize } from "./keywordSearch";
import { RateLimiter } from "./rateLimit";
import { EXAMPLE_PROMPTS } from "@/components/AiRecommend";

const courses = sampleCourses.map(toPublicForTest);
const catalog = buildCatalog(courses);

describe("근거 기반 추천: 환각 차단", () => {
  it("응답 스키마는 카탈로그 키만 enum으로 허용한다", () => {
    const s = recommendSchema(catalog.keys);
    expect(s.properties.course_keys.items.enum).toEqual(courses.map((_, i) => `C${i + 1}`));
    expect(s.properties.course_keys.maxItems).toBe(MAX_RECOMMENDATIONS);
  });

  it("모르는 키·중복·문자열 아닌 값은 버리고 실제 ID로 바꾼다", () => {
    const ids = resolveRecommendation(
      JSON.stringify({ course_keys: ["C2", "C99", "C2", 3, "가짜 교과목", " C1 "] }),
      catalog,
    );
    expect(ids).toEqual([courses[1].id, courses[0].id]);
    ids.forEach((id) => expect(courses.some((c) => c.id === id)).toBe(true));
  });

  it("형식이 깨진 응답은 예외 (화면은 키워드 검색으로 전환)", () => {
    expect(() => resolveRecommendation(undefined, catalog)).toThrow();
    expect(() => resolveRecommendation("not json", catalog)).toThrow();
    expect(() => resolveRecommendation('{"courses":["C1"]}', catalog)).toThrow();
  });

  it("빈 배열은 '맞는 교과목 없음'으로 정상 처리", () => {
    expect(resolveRecommendation('{"course_keys":[]}', catalog)).toEqual([]);
  });

  it("프롬프트에 관리자 정보·교수 이메일·디지털 배지가 들어가지 않는다", () => {
    const prompt = buildUserPrompt(catalog, "질문");
    expect(prompt).not.toMatch(/admin_qa|external_review|faculty_competency|data_warnings/);
    expect(prompt).not.toMatch(/badge|배지/);
    sampleCourses.forEach((c) => {
      if (c.course_info.professor_email) expect(prompt).not.toContain(c.course_info.professor_email);
      expect(prompt).not.toContain(c.aix_profile.badge.name_ko);
    });
    expect(prompt).toContain(courses[0].course_info.course_name_ko);
  });
});

describe("입력 정리", () => {
  it("공백·제어문자 정리, 길이 제한, 빈 값 거부", () => {
    expect(sanitizeQuery("  경영학과\n\n  초보\u0000 ")).toBe("경영학과 초보");
    expect(sanitizeQuery("가".repeat(1000))?.length).toBe(MAX_QUERY_LENGTH);
    expect(sanitizeQuery("   ")).toBeNull();
    expect(sanitizeQuery(42)).toBeNull();
  });
});

describe("예시 프롬프트", () => {
  it("디지털 배지를 언급하지 않는다", () => {
    EXAMPLE_PROMPTS.forEach((p) => expect(p).not.toMatch(/배지|badge/i));
  });
});

describe("키워드 검색 (AI 실패 시 대체)", () => {
  it("조사·불용어를 떼어 낸다", () => {
    expect(tokenize("정치외교학과인데 철학 수업 추천해줘")).toEqual(["정치외교학과", "철학"]);
  });

  it("문장으로 물어도 관련 교과목을 찾는다", () => {
    const target = courses.find((c) => c.course_info.department.includes("정치"))!;
    const res = keywordSearch(courses, `${target.course_info.department}에서 들을 과목`);
    expect(res[0].id).toBe(target.id);
  });

  it("맞는 단어가 없으면 빈 결과", () => {
    expect(keywordSearch(courses, "양자역학 천체물리")).toEqual([]);
    expect(keywordSearch(courses, "과목 추천")).toEqual([]);
  });
});

describe("호출 제한", () => {
  it("창 안에서는 max회까지만 허용하고, 창이 지나면 다시 허용", () => {
    const rl = new RateLimiter({ max: 2, windowMs: 1000 });
    expect(rl.take("a", 0).ok).toBe(true);
    expect(rl.take("a", 10).ok).toBe(true);
    const blocked = rl.take("a", 20);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBe(1);
    expect(rl.take("b", 20).ok).toBe(true);
    expect(rl.take("a", 1001).ok).toBe(true);
  });

  it("키가 너무 많아지면 오래된 것부터 정리", () => {
    const rl = new RateLimiter({ max: 1, windowMs: 1000 }, 2);
    rl.take("a", 0);
    rl.take("b", 0);
    rl.take("c", 0);
    expect(rl.take("c", 1).ok).toBe(false);
  });
});
