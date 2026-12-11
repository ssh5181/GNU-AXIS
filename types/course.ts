// PRD.md §3 확정 데이터 스키마 (변경 시 PRD와 함께 갱신)

export type DevType = "AI-X 교과목 신규 개발" | "기존 AI-X 교과목 인증";
export type OperationStatus = "운영 완료(실증형)" | "설계 완료(개설 예정형)";
export type AixType = "AI 이해형" | "AI 활용형" | "AI 분석형" | "AI 창작·설계형";
export type LevelType = "L1" | "L2" | "L3" | "미기재";

export interface CourseRecord {
  id: string; // UUID (DB 자동 생성)
  report_id: string; // 예: "2026-AIX-SOC-001"
  created_at: string;
  updated_at: string;
  is_published: boolean; // 관리자 승인 여부 (true일 때만 대외 공개)

  // 1. 기본 식별 및 학사 정보
  course_info: {
    dev_type: DevType;
    operation_status: OperationStatus;
    college: string;
    department: string;
    course_name_ko: string;
    course_name_en: string | null;
    course_code: string | null;
    course_category: string;
    credits: number;
    theory_hours: number | null;
    practice_hours: number | null;
    target_grade_sem: string;
    operated_sem: string | null;
    scheduled_sem: string;
    professor_name: string;
    professor_email: string | null;
    teaching_methods: string[];
  };

  // 2. AI-X 유형 및 역량·디지털 배지
  aix_profile: {
    aix_types: AixType[];
    aix_type_rationale: string;
    student_target_level: {
      ai_usage: LevelType;
      activity_type: LevelType;
      ai_ethics: LevelType;
      overall_level: string;
    };
    badge: {
      name_ko: string;
      name_en: string | null;
      description: string;
      criteria: string[];
    };
    keywords: string[];
  };

  // 3. 전공-AI 연계 설계 및 수업 모듈
  pedagogy: {
    problem_definition: string;
    linkage_models: string[];
    linkage_workflow: string;
    integrated_outcome: string;
    module_summary: string;
    weekly_topics: Array<{
      week: string;
      topic: string;
      core_question_or_activity: string;
    }>;
    ai_tools_used: string[];
    student_artifacts: string[];
  };

  // 4. 평가 체계 및 AI 윤리 규칙
  assessment: {
    semester_weights: Array<{ item: string; weight: number }>;
    rubric_aix_ratio: number | null;
    semester_aix_estimated_ratio: number | null;
    ai_feedback_policy: string;
    ethics_security_rules: string[];
  };

  // 5. 학과 교육과정 로드맵
  curriculum_roadmap: {
    prereq_courses: string[];
    parallel_courses: string[];
    advanced_courses: string[];
  };

  // 6. [관리자 전용 — 대외 공개 및 A4 인쇄 시 제외]
  admin_qa: {
    external_review_score: number | null;
    external_review_summary: string | null;
    faculty_competency_score: number | null;
    faculty_training_count: number;
    data_warnings: string[];
  };
}

/** 공개 화면·인쇄용 레코드: admin_qa를 타입 수준에서 제거 */
export type PublicCourse = Omit<CourseRecord, "admin_qa">;

/** 파싱 결과·편집 폼에서 다루는 본문 (DB가 관리하는 메타 필드 제외) */
export type CourseData = Omit<CourseRecord, "id" | "created_at" | "updated_at" | "is_published">;

/** 관리자 목록용 요약 */
export interface AdminCourseRow {
  id: string;
  report_id: string;
  is_published: boolean;
  updated_at: string;
  college: string;
  department: string;
  course_name_ko: string;
  operation_status: string;
  warning_count: number;
}
