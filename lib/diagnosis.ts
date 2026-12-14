import type { AixType, PublicCourse } from "@/types/course";
import { overallLevelCode } from "./courseUtils";
import { LEVEL_NAME, buildReasonTags, isHandsOn, type ReasonTag } from "./reasons";
import { MAX_RECOMMENDATIONS } from "./recommendCore";

/**
 * 30초 자가진단: 질문 4개로 UNESCO 학생 AI 역량 수준(L1 이해 · L2 적용 · L3 창조)을 추정하고
 * 교과목 데이터만으로 점수를 매겨 추천한다. AI를 부르지 않으므로 즉시, 언제나 동작한다.
 */

export type Level = keyof typeof LEVEL_NAME;
export type Method = "hands_on" | "lecture" | "any";

export interface DiagnosisAnswers {
  /** 단과대학 이름. 미정이면 "" */
  college: string;
  experience: string;
  goal: string;
  method: Method;
}

export const EXPERIENCE_OPTIONS: Array<{ id: string; label: string; level: Level }> = [
  { id: "none", label: "AI를 거의 써 본 적 없어요", level: "L1" },
  { id: "basic", label: "ChatGPT 같은 AI로 검색·요약을 해 봤어요", level: "L1" },
  { id: "regular", label: "과제나 공부에 AI를 목적에 맞게 자주 써요", level: "L2" },
  { id: "advanced", label: "AI로 데이터를 분석하거나 결과물을 직접 만들어 봤어요", level: "L3" },
];

export const GOAL_OPTIONS: Array<{ id: string; label: string; aixType: AixType }> = [
  { id: "understand", label: "AI가 어떻게 작동하고 어디까지 믿을 수 있는지 알고 싶어요", aixType: "AI 이해형" },
  { id: "apply", label: "내 전공 공부와 과제에 AI를 잘 활용하고 싶어요", aixType: "AI 활용형" },
  { id: "analyze", label: "AI로 데이터를 분석하고 근거를 찾고 싶어요", aixType: "AI 분석형" },
  { id: "create", label: "AI로 작품·서비스·설계안을 만들어 보고 싶어요", aixType: "AI 창작·설계형" },
];

export const METHOD_OPTIONS: Array<{ id: Method; label: string }> = [
  { id: "hands_on", label: "실습·프로젝트 중심" },
  { id: "lecture", label: "강의·토론 중심" },
  { id: "any", label: "상관없어요" },
];

export const LEVEL_DESCRIPTION: Record<Level, string> = {
  L1: "AI의 원리와 한계를 이해하고, 안내에 따라 책임 있게 써 보는 단계예요.",
  L2: "전공 문제에 AI를 목적에 맞게 적용하고, 결과를 스스로 검증하는 단계예요.",
  L3: "AI를 활용해 새로운 분석이나 결과물을 설계하고 만들어 내는 단계예요.",
};

export function estimateLevel(experienceId: string): Level {
  return EXPERIENCE_OPTIONS.find((o) => o.id === experienceId)?.level ?? "L1";
}

export interface DiagnosisResult {
  level: Level;
  aixType?: AixType;
  courses: PublicCourse[];
  tags: Record<string, ReasonTag[]>;
}

/** 점수: 같은 단과대학 3, AI-X 유형 주 3·보조 2, 수준 일치 3·인접 1, 수업 방식 2 */
export function diagnose(courses: readonly PublicCourse[], a: DiagnosisAnswers): DiagnosisResult {
  const level = estimateLevel(a.experience);
  const aixType = GOAL_OPTIONS.find((o) => o.id === a.goal)?.aixType;
  const lvNum = Number(level.slice(1));

  const scored = courses.map((c, i) => {
    let score = 0;
    const codes: string[] = [];
    if (a.college && c.course_info.college === a.college) {
      score += 3;
      codes.push("major");
    }
    if (aixType) {
      const idx = c.aix_profile.aix_types.indexOf(aixType);
      if (idx >= 0) {
        score += idx === 0 ? 3 : 2;
        codes.push("aix_type");
      }
    }
    const cl = overallLevelCode(c);
    if (cl) {
      const d = Math.abs(Number(cl.slice(1)) - lvNum);
      if (d === 0) {
        score += 3;
        codes.push("level");
      } else if (d === 1) score += 1;
    }
    if (a.method === "hands_on" && isHandsOn(c)) {
      score += 2;
      codes.push("hands_on");
    } else if (a.method === "lecture" && !(c.course_info.practice_hours ?? 0)) {
      score += 1;
    }
    return { c, i, score, codes };
  });

  const top = scored
    .filter((s) => s.score > 0)
    .sort((x, y) => y.score - x.score || x.i - y.i)
    .slice(0, MAX_RECOMMENDATIONS);

  const tags: Record<string, ReasonTag[]> = {};
  for (const s of top) {
    tags[s.c.id] = buildReasonTags(s.c, { codes: s.codes, aixType }).map((t) =>
      // 자가진단은 학생이 고른 단과대학과 같다는 뜻이라 문구를 맞춘다
      t.code === "major" ? { ...t, label: `내 단과대학 · ${s.c.course_info.department}` } : t,
    );
  }
  return { level, aixType, courses: top.map((s) => s.c), tags };
}
