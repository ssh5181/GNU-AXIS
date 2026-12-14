import type { PublicCourse } from "@/types/course";
import { FEATURES } from "./site";

/**
 * 경상국립대학교 AXIS 교육체계 문구 (웹 메인 섹션 · 상세 페이지 · 인쇄 가이드북 공통).
 * 문구를 고치면 화면과 PDF에 함께 반영된다.
 */
export type AxisKey = "unesco" | "a" | "x" | "i" | "s";

export interface AxisStep {
  key: AxisKey;
  /** 카드에 크게 표시하는 글자 */
  mark: string;
  /** 영문 풀이 */
  en: string;
  /** 한글 핵심 문구 */
  title: string;
  /** 보조 설명 (없으면 생략) */
  desc?: string;
  /** 이 가이드의 교과목 정보 중 해당 단계를 보여주는 항목 */
  guideFields: string[];
}

export const AXIS_FOUNDATION: AxisStep = {
  key: "unesco",
  mark: "UNESCO",
  en: "AI Competency Framework",
  title: "UNESCO AI 역량프레임워크",
  desc: "교수자 및 교육환경 AI 역량 기준 적용",
  guideFields: ["학생 목표 역량 수준 (AI활용도 · 활동유형 · AI윤리)"],
};

export const AXIS_STEPS: AxisStep[] = [
  {
    key: "a",
    mark: "A",
    en: "AI-applied majors",
    title: "도메인 지식 및 AI 교육의 모듈화",
    guideFields: ["전공-AI 연계 설계 (문제 정의 · 연계 모델 · 핵심 절차)"],
  },
  {
    key: "x",
    mark: "X",
    en: "X-disciplinary modules",
    title: "교과목 내 AI 융합 교육 내용 구성",
    guideFields: ["AI-X 유형", "주차별 수업 모듈", "활용 AI 도구"],
  },
  {
    key: "i",
    mark: "I",
    en: "Intelligent feedback",
    title: "AI를 활용한 스마트 피드백",
    desc: "AI 활용 루브릭 설계 및 평가 고도화",
    guideFields: ["평가 구성 · 루브릭 내 AI 비중", "교수자-AI 피드백 분담"],
  },
  {
    key: "s",
    mark: "S",
    en: "Success in career",
    title: "학생 AI 역량 학습 성과 연계 진로 개척 능력 함양",
    // 디지털 배지는 운영 전이라 FEATURES.digitalBadge가 꺼져 있으면 문구에서 뺀다
    desc: FEATURES.digitalBadge ? "AI 역량 획득과 디지털 배지 발급" : undefined,
    guideFields: FEATURES.digitalBadge ? ["디지털 배지 · 취득 조건", "교육과정 이수 체계"] : ["교육과정 이수 체계"],
  },
];

/** UNESCO 기반 + A·X·I·S 전체 흐름 */
export const AXIS_FLOW: AxisStep[] = [AXIS_FOUNDATION, ...AXIS_STEPS];

export const AXIS_INTRO = {
  heading: "AXIS 교육체계",
  lead: "UNESCO AI 역량프레임워크를 기반으로 전공 교육과 AI를 단계적으로 잇는 경상국립대학교의 AI 융합 교육 모델입니다.",
};

/** 단계별로 현재 수록 교과목에서 뽑은 한 줄 수치 (메인 섹션 상세 패널용) */
export function axisStepStats(courses: PublicCourse[]): Record<AxisKey, { value: string; label: string }> {
  const models = new Set(courses.flatMap((c) => c.pedagogy.linkage_models.map((m) => m.trim()).filter(Boolean)));
  const ratios = courses.map((c) => c.assessment.rubric_aix_ratio).filter((r): r is number => r != null);
  const avg = ratios.length ? Math.round(ratios.reduce((a, b) => a + b, 0) / ratios.length) : null;
  const badges = courses.filter((c) => c.aix_profile.badge.name_ko.trim()).length;
  const roadmaps = courses.filter((c) => {
    const rm = c.curriculum_roadmap;
    return rm.prereq_courses.length + rm.parallel_courses.length + rm.advanced_courses.length > 0;
  }).length;
  const levels = courses.filter((c) => c.aix_profile.student_target_level.overall_level.trim()).length;

  return {
    unesco: { value: `${levels}개`, label: "목표 역량 수준을 설정한 교과목" },
    a: { value: `${models.size}종`, label: "전공-AI 연계 모델" },
    x: { value: `${courses.length}개`, label: "AI 융합 모듈을 운영하는 교과목" },
    i: { value: avg != null ? `${avg}%` : "-", label: "루브릭 내 AI·검증·윤리 평균 비중" },
    s: FEATURES.digitalBadge
      ? { value: `${badges}개`, label: "디지털 배지 연계 교과목" }
      : { value: `${roadmaps}개`, label: "교육과정 이수 체계를 갖춘 교과목" },
  };
}

/** 교과목 한 건을 A·X·I·S 단계로 요약 (상세 페이지 "이 교과목의 AXIS") */
export function courseAxisSummary(course: PublicCourse): Record<Exclude<AxisKey, "unesco">, { text: string; sub?: string; anchor: string }> {
  const pd = course.pedagogy;
  const as = course.assessment;
  const ap = course.aix_profile;
  return {
    a: { text: pd.linkage_models.join(", ") || "-", sub: pd.linkage_workflow || undefined, anchor: "axis-a" },
    x: { text: ap.aix_types.join(", ") || "-", sub: pd.module_summary || undefined, anchor: "axis-x" },
    i: {
      text: as.rubric_aix_ratio != null ? `루브릭 AI 비중 ${as.rubric_aix_ratio}%` : "AI 활용 평가",
      sub: as.ai_feedback_policy || undefined,
      anchor: "axis-i",
    },
    s: FEATURES.digitalBadge
      ? { text: ap.badge.name_ko || "-", sub: ap.badge.name_en ?? undefined, anchor: "axis-s" }
      : {
          text: course.curriculum_roadmap.advanced_courses.length
            ? `후수 ${course.curriculum_roadmap.advanced_courses.join(", ")}`
            : "교육과정 이수 체계",
          sub: course.curriculum_roadmap.prereq_courses.length
            ? `선수 ${course.curriculum_roadmap.prereq_courses.join(", ")}`
            : undefined,
          anchor: "axis-s",
        },
  };
}
