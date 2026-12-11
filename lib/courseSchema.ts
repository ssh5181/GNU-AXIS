/**
 * Gemini Structured Output용 JSON Schema (PRD §3 CourseRecord에서 DB 메타 필드 제외).
 * responseJsonSchema로 전달한다.
 */
const S = { type: "string" } as const;
const N = { type: "number" } as const;
const nullable = (t: object) => ({ anyOf: [t, { type: "null" }] });
const arr = (items: object) => ({ type: "array", items });
const obj = (properties: Record<string, object>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
});
const LEVEL = { type: "string", enum: ["L1", "L2", "L3", "미기재"] };

export const COURSE_JSON_SCHEMA = obj({
  report_id: S,
  course_info: obj({
    dev_type: { type: "string", enum: ["AI-X 교과목 신규 개발", "기존 AI-X 교과목 인증"] },
    operation_status: { type: "string", enum: ["운영 완료(실증형)", "설계 완료(개설 예정형)"] },
    college: S,
    department: S,
    course_name_ko: S,
    course_name_en: nullable(S),
    course_code: nullable(S),
    course_category: S,
    credits: N,
    theory_hours: nullable(N),
    practice_hours: nullable(N),
    target_grade_sem: S,
    operated_sem: nullable(S),
    scheduled_sem: S,
    professor_name: S,
    professor_email: nullable(S),
    teaching_methods: arr(S),
  }),
  aix_profile: obj({
    aix_types: arr({ type: "string", enum: ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"] }),
    aix_type_rationale: S,
    student_target_level: obj({
      ai_usage: LEVEL,
      activity_type: LEVEL,
      ai_ethics: LEVEL,
      overall_level: S,
    }),
    badge: obj({
      name_ko: S,
      name_en: nullable(S),
      description: S,
      criteria: arr(S),
    }),
    keywords: arr(S),
  }),
  pedagogy: obj({
    problem_definition: S,
    linkage_models: arr(S),
    linkage_workflow: S,
    integrated_outcome: S,
    module_summary: S,
    weekly_topics: arr(obj({ week: S, topic: S, core_question_or_activity: S })),
    ai_tools_used: arr(S),
    student_artifacts: arr(S),
  }),
  assessment: obj({
    semester_weights: arr(obj({ item: S, weight: N })),
    rubric_aix_ratio: nullable(N),
    semester_aix_estimated_ratio: nullable(N),
    ai_feedback_policy: S,
    ethics_security_rules: arr(S),
  }),
  curriculum_roadmap: obj({
    prereq_courses: arr(S),
    parallel_courses: arr(S),
    advanced_courses: arr(S),
  }),
  admin_qa: obj({
    external_review_score: nullable(N),
    external_review_summary: nullable(S),
    faculty_competency_score: nullable(N),
    faculty_training_count: N,
    data_warnings: arr(S),
  }),
});
