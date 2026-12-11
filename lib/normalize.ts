import type { AixType, CourseData, DevType, LevelType, OperationStatus } from "@/types/course";

/**
 * Gemini 응답·폼 입력을 CourseData 형태로 강제 정규화한다.
 * 누락·형식 오류는 기본값으로 채우고, 그 사실을 warnings에 남긴다.
 */

const DEV_TYPES: DevType[] = ["AI-X 교과목 신규 개발", "기존 AI-X 교과목 인증"];
const STATUSES: OperationStatus[] = ["운영 완료(실증형)", "설계 완료(개설 예정형)"];
const AIX: AixType[] = ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"];
const LEVELS: LevelType[] = ["L1", "L2", "L3", "미기재"];

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
const strOrNull = (v: unknown): string | null => str(v) || null;
const num = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
};
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(str).filter(Boolean) : typeof v === "string" ? v.split("\n").map((s) => s.trim()).filter(Boolean) : [];
const pick = <T extends string>(v: unknown, allowed: T[], fallback: T): T =>
  allowed.includes(str(v) as T) ? (str(v) as T) : fallback;

export function normalizeKeyword(k: string): string {
  return k.replace(/^#+/, "").trim();
}

export function normalizeCourseData(input: unknown): CourseData {
  const root = obj(input);
  const ci = obj(root.course_info);
  const ap = obj(root.aix_profile);
  const lv = obj(ap.student_target_level);
  const badge = obj(ap.badge);
  const pd = obj(root.pedagogy);
  const as = obj(root.assessment);
  const cr = obj(root.curriculum_roadmap);
  const qa = obj(root.admin_qa);

  const warnings = strArr(qa.data_warnings);
  const credits = num(ci.credits);
  if (credits == null) warnings.push("[자동 검사] 학점(credits)을 숫자로 읽지 못해 0으로 두었습니다.");

  const aixTypes = (Array.isArray(ap.aix_types) ? ap.aix_types : [])
    .map(str)
    .filter((t): t is AixType => AIX.includes(t as AixType));

  const data: CourseData = {
    report_id: str(root.report_id),
    course_info: {
      dev_type: pick(ci.dev_type, DEV_TYPES, "AI-X 교과목 신규 개발"),
      operation_status: pick(ci.operation_status, STATUSES, "설계 완료(개설 예정형)"),
      college: str(ci.college),
      department: str(ci.department),
      course_name_ko: str(ci.course_name_ko),
      course_name_en: strOrNull(ci.course_name_en),
      course_code: strOrNull(ci.course_code),
      course_category: str(ci.course_category),
      credits: credits ?? 0,
      theory_hours: num(ci.theory_hours),
      practice_hours: num(ci.practice_hours),
      target_grade_sem: str(ci.target_grade_sem),
      operated_sem: strOrNull(ci.operated_sem),
      scheduled_sem: str(ci.scheduled_sem),
      professor_name: str(ci.professor_name),
      professor_email: strOrNull(ci.professor_email),
      teaching_methods: strArr(ci.teaching_methods),
    },
    aix_profile: {
      aix_types: Array.from(new Set(aixTypes)),
      aix_type_rationale: str(ap.aix_type_rationale),
      student_target_level: {
        ai_usage: pick(lv.ai_usage, LEVELS, "미기재"),
        activity_type: pick(lv.activity_type, LEVELS, "미기재"),
        ai_ethics: pick(lv.ai_ethics, LEVELS, "미기재"),
        overall_level: str(lv.overall_level),
      },
      badge: {
        name_ko: str(badge.name_ko),
        name_en: strOrNull(badge.name_en),
        description: str(badge.description),
        criteria: strArr(badge.criteria),
      },
      keywords: Array.from(new Set(strArr(ap.keywords).map(normalizeKeyword).filter(Boolean))),
    },
    pedagogy: {
      problem_definition: str(pd.problem_definition),
      linkage_models: strArr(pd.linkage_models),
      linkage_workflow: str(pd.linkage_workflow),
      integrated_outcome: str(pd.integrated_outcome),
      module_summary: str(pd.module_summary),
      weekly_topics: (Array.isArray(pd.weekly_topics) ? pd.weekly_topics : []).map((w) => {
        const o = obj(w);
        return { week: str(o.week), topic: str(o.topic), core_question_or_activity: str(o.core_question_or_activity) };
      }),
      ai_tools_used: strArr(pd.ai_tools_used),
      student_artifacts: strArr(pd.student_artifacts),
    },
    assessment: {
      semester_weights: (Array.isArray(as.semester_weights) ? as.semester_weights : [])
        .map((w) => {
          const o = obj(w);
          return { item: str(o.item), weight: num(o.weight) ?? 0 };
        })
        .filter((w) => w.item),
      rubric_aix_ratio: num(as.rubric_aix_ratio),
      semester_aix_estimated_ratio: num(as.semester_aix_estimated_ratio),
      ai_feedback_policy: str(as.ai_feedback_policy),
      ethics_security_rules: strArr(as.ethics_security_rules),
    },
    curriculum_roadmap: {
      prereq_courses: strArr(cr.prereq_courses),
      parallel_courses: strArr(cr.parallel_courses),
      advanced_courses: strArr(cr.advanced_courses),
    },
    admin_qa: {
      external_review_score: num(qa.external_review_score),
      external_review_summary: strOrNull(qa.external_review_summary),
      faculty_competency_score: num(qa.faculty_competency_score),
      faculty_training_count: num(qa.faculty_training_count) ?? 0,
      data_warnings: warnings,
    },
  };
  return data;
}

/** 승인(공개) 전에 반드시 채워져야 하는 항목. 비어 있으면 메시지 목록을 돌려준다. */
export function publishBlockers(d: CourseData): string[] {
  const b: string[] = [];
  const ci = d.course_info;
  if (!d.report_id) b.push("보고서 ID");
  if (!ci.college) b.push("단과대학");
  if (!ci.department) b.push("학과/학부");
  if (!ci.course_name_ko) b.push("교과목명(국문)");
  if (!ci.scheduled_sem) b.push("정규 개설 학기");
  if (!ci.professor_name) b.push("담당 교원");
  if (d.aix_profile.aix_types.length === 0) b.push("AI-X 유형");
  return b;
}

/** 학기 성적 구성 합계 (100이 아니면 경고용) */
export function weightSum(d: CourseData): number {
  return d.assessment.semester_weights.reduce((s, w) => s + (w.weight || 0), 0);
}
