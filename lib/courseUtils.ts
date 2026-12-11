import type { AixType, LevelType, OperationStatus, PublicCourse } from "@/types/course";
import { COLLEGE_ORDER_SOURCE } from "./collegeOrder";
import { compareDepartments, isKnownCollege, sortCollegesBy } from "./collegeOrderUtils";

export const AIX_TYPES: AixType[] = ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"];
export const LEVELS: Exclude<LevelType, "미기재">[] = ["L1", "L2", "L3"];
export const STATUSES: OperationStatus[] = ["운영 완료(실증형)", "설계 완료(개설 예정형)"];

export const AIX_TYPE_STYLE: Record<AixType, string> = {
  // GNU 배지 톤: 색 면 + 흰 글자 (blue / teal / grey / gold)
  "AI 이해형": "bg-gnu-blue text-white border-gnu-blue",
  "AI 활용형": "bg-gnu-teal text-white border-gnu-teal",
  "AI 분석형": "bg-gnu-grey text-white border-gnu-grey",
  "AI 창작·설계형": "bg-gnu-gold text-white border-gnu-gold",
};

export function statusShort(s: OperationStatus): string {
  return s === "운영 완료(실증형)" ? "실증형" : "설계형";
}

export const STATUS_STYLE: Record<OperationStatus, string> = {
  "운영 완료(실증형)": "bg-gnu-blue text-white border-gnu-blue",
  "설계 완료(개설 예정형)": "bg-ui-surface text-gnu-blue border-gnu-blue",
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

type CourseKey = { college: string; department: string; course_name_ko: string };

/** 단과대학 → 학과(2027 정원표 공식 순서) → 교과목명(가나다) 비교 */
export const compareCourseKeys = (a: CourseKey, b: CourseKey) =>
  compareDepartments(a, b) || a.course_name_ko.localeCompare(b.course_name_ko, "ko");

/** 교과목 목록을 공식 순서로 정렬 (목록·목차·인쇄 공통). 원본은 그대로. */
export function sortForGuidebook<T extends { course_info: CourseKey }>(courses: readonly T[]): T[] {
  return [...courses].sort((a, b) => compareCourseKeys(a.course_info, b.course_info));
}

/** 단과대학 필터·드롭다운용: 중복 제거 후 공식 순서 (목록에 없는 대학은 뒤에 가나다순) */
export function collegeOptions(colleges: string[]): string[] {
  return sortCollegesBy(Array.from(new Set(colleges.filter(Boolean))), (c) => c);
}

/** 공식 목록에 없는 단과대학 이름이면 경고 문구, 아니면 null. 경고만 하고 저장·공개는 막지 않는다. */
export function unknownCollegeWarning(college: string): string | null {
  if (!college.trim() || isKnownCollege(college)) return null;
  return `단과대학 '${college}'은(는) ${COLLEGE_ORDER_SOURCE}에 없는 이름입니다. 표기를 확인해 주세요. (목록에서는 정원표의 대학들 뒤에 놓입니다)`;
}

export function workflowSteps(workflow: string): string[] {
  return workflow.split(/\s*(?:→|->|>)\s*/).filter(Boolean);
}
