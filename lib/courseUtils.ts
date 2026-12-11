import type { AixType, LevelType, OperationStatus, PublicCourse } from "@/types/course";

export const AIX_TYPES: AixType[] = ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"];
export const LEVELS: Exclude<LevelType, "미기재">[] = ["L1", "L2", "L3"];
export const STATUSES: OperationStatus[] = ["운영 완료(실증형)", "설계 완료(개설 예정형)"];

export const AIX_TYPE_STYLE: Record<AixType, string> = {
  "AI 이해형": "bg-sky-100 text-sky-800 border-sky-200",
  "AI 활용형": "bg-emerald-100 text-emerald-800 border-emerald-200",
  "AI 분석형": "bg-violet-100 text-violet-800 border-violet-200",
  "AI 창작·설계형": "bg-amber-100 text-amber-800 border-amber-200",
};

export function statusShort(s: OperationStatus): string {
  return s === "운영 완료(실증형)" ? "실증형" : "설계형";
}

export const STATUS_STYLE: Record<OperationStatus, string> = {
  "운영 완료(실증형)": "bg-blue-700 text-white border-blue-700",
  "설계 완료(개설 예정형)": "bg-white text-blue-700 border-blue-700",
};

/** overall_level 문자열("Level 2 (문제해결)", "L2 Apply")에서 L1~L3 추출. 없으면 세부 수준 중 최댓값. */
export function overallLevelCode(c: PublicCourse): Exclude<LevelType, "미기재"> | null {
  const lv = c.aix_profile.student_target_level;
  const m = lv.overall_level.match(/(?:L|Level\s*)([123])/i);
  if (m) return `L${m[1]}` as "L1" | "L2" | "L3";
  const nums = [lv.ai_usage, lv.activity_type, lv.ai_ethics]
    .filter((v) => v !== "미기재")
    .map((v) => Number(v.slice(1)));
  return nums.length ? (`L${Math.max(...nums)}` as "L1" | "L2" | "L3") : null;
}

export function levelToNumber(l: LevelType): number {
  return l === "미기재" ? 0 : Number(l.slice(1));
}

export function hoursLabel(c: PublicCourse): string {
  const { credits, theory_hours, practice_hours } = c.course_info;
  const parts = [`${credits}학점`];
  if (theory_hours != null || practice_hours != null) {
    parts.push(`이론 ${theory_hours ?? "-"} · 실습 ${practice_hours ?? "-"}`);
  }
  return parts.join(" / ");
}

export function semesterLabel(sem: string): string {
  const m = sem.match(/^(\d{4})-(\d)$/);
  return m ? `${m[1]}년 ${m[2]}학기` : sem;
}

export interface CourseFilters {
  query: string;
  college: string;
  aixType: string;
  level: string;
  status: string;
  semester: string;
}

export const EMPTY_FILTERS: CourseFilters = {
  query: "",
  college: "",
  aixType: "",
  level: "",
  status: "",
  semester: "",
};

export function filterCourses(courses: PublicCourse[], f: CourseFilters): PublicCourse[] {
  const q = f.query.trim().toLowerCase();
  return courses.filter((c) => {
    const ci = c.course_info;
    if (f.college && ci.college !== f.college) return false;
    if (f.aixType && !c.aix_profile.aix_types.includes(f.aixType as AixType)) return false;
    if (f.level && overallLevelCode(c) !== f.level) return false;
    if (f.status && ci.operation_status !== f.status) return false;
    if (f.semester && ci.scheduled_sem !== f.semester) return false;
    if (q) {
      const hay = [
        ci.course_name_ko,
        ci.course_name_en ?? "",
        ci.department,
        ci.college,
        ci.professor_name,
        ...c.aix_profile.keywords,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b, "ko"));
}

export function courseStats(courses: PublicCourse[]) {
  return {
    total: courses.length,
    colleges: new Set(courses.map((c) => c.course_info.college)).size,
    badges: courses.filter((c) => c.aix_profile.badge.name_ko.trim()).length,
  };
}

/** 단과대학 → 학과 → 교과목 순 정렬 (목차·인쇄용) */
export function sortForGuidebook(courses: PublicCourse[]): PublicCourse[] {
  return [...courses].sort(
    (a, b) =>
      a.course_info.college.localeCompare(b.course_info.college, "ko") ||
      a.course_info.department.localeCompare(b.course_info.department, "ko") ||
      a.course_info.course_name_ko.localeCompare(b.course_info.course_name_ko, "ko"),
  );
}

export function workflowSteps(workflow: string): string[] {
  return workflow.split(/\s*(?:→|->|>)\s*/).filter(Boolean);
}
