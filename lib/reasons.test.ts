import { describe, expect, it } from "vitest";
import { sampleCourses } from "@/data/sampleCourses";
import type { PublicCourse } from "@/types/course";
import { toPublicForTest } from "./recommend.testutils";
import { MAX_TAGS, buildReasonTags } from "./reasons";
import { EXPERIENCE_OPTIONS, GOAL_OPTIONS, METHOD_OPTIONS, LEVEL_DESCRIPTION, diagnose, estimateLevel } from "./diagnosis";

const courses = sampleCourses.map(toPublicForTest);
const [c0] = courses;

const withPatch = (c: PublicCourse, patch: (x: PublicCourse) => void) => {
  const copy = structuredClone(c);
  patch(copy);
  return copy;
};

describe("추천 이유 태그: 문구는 교과목 데이터에서만", () => {
  it("데이터 값으로 문구를 만든다", () => {
    const tags = buildReasonTags(c0, { codes: ["major", "aix_type", "hands_on"] });
    expect(tags.map((t) => t.label)).toEqual([
      `전공 연계 · ${c0.course_info.department}`,
      c0.aix_profile.aix_types[0],
      expect.stringMatching(/^실습/),
    ]);
  });

  it("데이터로 확인되지 않는 근거는 태그를 만들지 않는다", () => {
    const lecture = withPatch(c0, (x) => {
      x.course_info.practice_hours = 0;
      x.course_info.teaching_methods = ["강의", "토론"];
      x.aix_profile.student_target_level.ai_ethics = "미기재";
    });
    expect(buildReasonTags(lecture, { codes: ["hands_on", "ethics"] })).toEqual([]);
    expect(buildReasonTags(c0, { codes: ["topic"], keywords: ["없는키워드"] })).toEqual([]);
    expect(buildReasonTags(c0, { codes: ["unknown_code"] })).toEqual([]);
  });

  it("교과목에 없는 AI-X 유형은 쓰지 않고 실제 주 유형으로 대체", () => {
    const missing = ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"].find(
      (t) => !(c0.aix_profile.aix_types as string[]).includes(t),
    )!;
    expect(buildReasonTags(c0, { codes: ["aix_type"], aixType: missing })[0].label).toBe(c0.aix_profile.aix_types[0]);
  });

  it(`태그는 최대 ${MAX_TAGS}개`, () => {
    const tags = buildReasonTags(c0, {
      codes: ["major", "level", "aix_type", "hands_on", "ethics", "topic"],
      keywords: c0.aix_profile.keywords,
    });
    expect(tags.length).toBe(MAX_TAGS);
  });
});

describe("30초 자가진단", () => {
  it("AI 경험으로 L1~L3 수준을 추정한다", () => {
    expect(estimateLevel("none")).toBe("L1");
    expect(estimateLevel("regular")).toBe("L2");
    expect(estimateLevel("advanced")).toBe("L3");
    expect(estimateLevel("???")).toBe("L1");
    Object.values(LEVEL_DESCRIPTION).forEach((d) => expect(d.length).toBeGreaterThan(0));
  });

  it("단과대학·유형·수준·수업 방식이 맞는 교과목을 먼저, 근거 태그와 함께", () => {
    const target = c0;
    const lv = target.aix_profile.student_target_level.overall_level.match(/[123]/)![0];
    const exp = EXPERIENCE_OPTIONS.find((o) => o.level === `L${lv}`)!;
    const goal = GOAL_OPTIONS.find((o) => o.aixType === target.aix_profile.aix_types[0])!;
    const r = diagnose(courses, { college: target.course_info.college, experience: exp.id, goal: goal.id, method: "hands_on" });
    expect(r.level).toBe(`L${lv}`);
    expect(r.courses[0].id).toBe(target.id);
    const labels = r.tags[target.id].map((t) => t.label);
    expect(labels[0]).toBe(`내 단과대학 · ${target.course_info.department}`);
    expect(labels).toContain(goal.aixType);
  });

  it("결과는 언제나 실제 교과목이고, 맞는 게 없으면 빈 결과", () => {
    const r = diagnose(courses, { college: "약학대학", experience: "none", goal: "create", method: "any" });
    r.courses.forEach((c) => expect(courses).toContain(c));
    expect(diagnose([], { college: "", experience: "none", goal: "apply", method: "any" }).courses).toEqual([]);
  });

  it("질문 문구에 디지털 배지가 없다", () => {
    [...EXPERIENCE_OPTIONS, ...GOAL_OPTIONS, ...METHOD_OPTIONS].forEach((o) => expect(o.label).not.toMatch(/배지|badge/i));
    Object.values(LEVEL_DESCRIPTION).forEach((d) => expect(d).not.toMatch(/배지/));
  });
});
