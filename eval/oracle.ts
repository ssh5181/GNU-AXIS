import type { PublicCourse } from "@/types/course";
import type { ReasonTag } from "@/lib/reasons";

/**
 * 독립 검증기: 앱의 buildReasonTags를 쓰지 않고, 화면에 나갈 태그 문구가 교과목 데이터와 맞는지 따로 판정한다.
 * fact = 문구 속 사실(학과명, 수준, 시수, 키워드 등)이 데이터와 일치하는가
 * kind = "fact"(사실만 말함) | "judgment"(사실 + '맞음/연계' 같은 적합성 판단을 함께 말함)
 */
export function judgeTag(c: PublicCourse, t: ReasonTag): { grounded: boolean; kind: "fact" | "judgment" } {
  const ci = c.course_info;
  const ap = c.aix_profile;
  const lv = ap.student_target_level;
  let m: RegExpMatchArray | null;
  switch (t.code) {
    case "major":
      m = t.label.match(/^(?:전공 연계|내 단과대학) · (.+)$/);
      return { grounded: !!m && m[1] === ci.department, kind: "judgment" };
    case "level": {
      m = t.label.match(/^내 수준에 맞음 · (L[123]) (이해|적용|창조)$/);
      const name = { L1: "이해", L2: "적용", L3: "창조" } as const;
      const overall = lv.overall_level.match(/(?:L|Level\s*)([123])/i);
      const subs = [lv.ai_usage, lv.activity_type, lv.ai_ethics].filter((x) => x !== "미기재").map((x) => Number(x[1]));
      const code = overall ? `L${overall[1]}` : subs.length ? `L${Math.max(...subs)}` : null;
      return { grounded: !!m && m[1] === code && m[2] === name[m[1] as "L1"], kind: "judgment" };
    }
    case "aix_type":
      return { grounded: (ap.aix_types as string[]).includes(t.label), kind: "fact" };
    case "hands_on":
      if ((m = t.label.match(/^실습 (\d+)시간$/))) return { grounded: Number(m[1]) === ci.practice_hours, kind: "fact" };
      return {
        grounded: t.label === "실습·프로젝트 수업" && ci.teaching_methods.some((x) => /실습|프로젝트|PBL|프로토타입|워크숍|제작|코딩|랩|lab/i.test(x)),
        kind: "fact",
      };
    case "ethics":
      m = t.label.match(/^AI 윤리 (L[123])$/);
      return { grounded: !!m && m[1] === lv.ai_ethics, kind: "fact" };
    case "topic":
      m = t.label.match(/^#(.+)$/);
      return { grounded: !!m && ap.keywords.includes(m[1]), kind: "fact" };
    default:
      return { grounded: false, kind: "fact" };
  }
}
