import type { AixType, PublicCourse } from "@/types/course";
import { AIX_TYPES, overallLevelCode } from "./courseUtils";

/**
 * "왜 추천했나요" 태그.
 * AI(또는 자가진단)는 아래 근거 코드만 고르고, 태그 문구는 언제나 교과목 데이터에서 만든다.
 * 데이터로 확인되지 않는 근거는 태그를 만들지 않는다 (예: 실습 시수가 없는데 '실습' 근거).
 */
export const REASON_CODES = ["major", "level", "aix_type", "hands_on", "ethics", "topic"] as const;
export type ReasonCode = (typeof REASON_CODES)[number];

/** AI 응답·자가진단 결과가 주는 근거 (검증 전) */
export interface ReasonInput {
  codes: readonly string[];
  /** aix_type 근거일 때 어떤 유형이 맞는지 */
  aixType?: string;
  /** topic 근거일 때 맞은 키워드 */
  keywords?: readonly string[];
}

export interface ReasonTag {
  code: ReasonCode;
  label: string;
}

export const MAX_TAGS = 3;

export const LEVEL_NAME = { L1: "이해", L2: "적용", L3: "창조" } as const;

const HANDS_ON = /실습|프로젝트|PBL|프로토타입|워크숍|제작|코딩|랩|lab/i;

export function isHandsOn(c: PublicCourse): boolean {
  return (c.course_info.practice_hours ?? 0) > 0 || c.course_info.teaching_methods.some((m) => HANDS_ON.test(m));
}

/**
 * 근거 코드 → 실제 데이터로 만든 태그. 확인되지 않는 코드·키워드는 버린다.
 * 서버(응답 검증)와 브라우저(표시 직전 재검증)가 같은 함수를 쓴다.
 */
export function buildReasonTags(c: PublicCourse, input: ReasonInput): ReasonTag[] {
  const ci = c.course_info;
  const ap = c.aix_profile;
  const tags: ReasonTag[] = [];
  const seen = new Set<string>();
  const push = (code: ReasonCode, label: string) => {
    if (!seen.has(label)) {
      seen.add(label);
      tags.push({ code, label });
    }
  };

  for (const code of input.codes) {
    switch (code) {
      case "major":
        push("major", `전공 연계 · ${ci.department}`);
        break;
      case "level": {
        const lv = overallLevelCode(c);
        if (lv) push("level", `내 수준에 맞음 · ${lv} ${LEVEL_NAME[lv]}`);
        break;
      }
      case "aix_type": {
        const t = (ap.aix_types as string[]).includes(input.aixType ?? "") ? input.aixType : ap.aix_types[0];
        if (t) push("aix_type", t);
        break;
      }
      case "hands_on":
        if (isHandsOn(c)) push("hands_on", ci.practice_hours ? `실습 ${ci.practice_hours}시간` : "실습·프로젝트 수업");
        break;
      case "ethics": {
        const e = ap.student_target_level.ai_ethics;
        if (e !== "미기재") push("ethics", `AI 윤리 ${e}`);
        break;
      }
      case "topic":
        for (const k of input.keywords ?? []) if (ap.keywords.includes(k)) push("topic", `#${k}`);
        break;
    }
  }
  return tags.slice(0, MAX_TAGS);
}

export const isAixType = (s: string): s is AixType => (AIX_TYPES as string[]).includes(s);
