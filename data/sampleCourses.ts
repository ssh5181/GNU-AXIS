import type { CourseRecord } from "@/types/course";

/**
 * Sprint 1 Mock 데이터 (PRD.md §7).
 * 실제 결과보고서에서 파싱한 값이 아니라 화면·인쇄 레이아웃 검증용 예시입니다.
 * 교수명 등 개인 식별 정보는 가명 처리했습니다.
 * Sprint 2에서 Supabase `courses` 테이블 조회로 교체합니다.
 */
export const sampleCourses: CourseRecord[] = [
  {
    id: "7d1c2b9e-3f4a-4c6e-9b1a-0a2f5e8c1d01",
    report_id: "2026-AIX-SOC-001",
    created_at: "2026-12-01T09:00:00+09:00",
    updated_at: "2026-12-05T14:30:00+09:00",
    is_published: true,
    course_info: {
      dev_type: "AI-X 교과목 신규 개발",
      operation_status: "운영 완료(실증형)",
      college: "사회과학대학",
      department: "정치외교학과",
      course_name_ko: "AI 시대의 정치적 판단과 토론",
      course_name_en: "Political Judgment and Deliberation in the Age of AI",
      course_code: "POL3021",
      course_category: "전공선택",
      credits: 3,
      theory_hours: 2,
      practice_hours: 1,
      target_grade_sem: "3학년 2학기",
      operated_sem: "2026-2",
      scheduled_sem: "2027-2",
      professor_name: "김○○",
      professor_email: null,
      teaching_methods: ["미니강의", "질의기반학습(QBL)", "동료 피드백", "구조화 토론"],
    },
    aix_profile: {
      aix_types: ["AI 활용형", "AI 분석형"],
      aix_type_rationale:
        "학생이 먼저 자신의 정치적 판단을 작성·봉인한 뒤 생성형 AI에게 반론을 요청하고, 그 반론의 근거를 검증하여 판단을 재구성한다. AI를 정답 제공자가 아닌 비판적 대화 상대로 활용하며, 반론의 논리 구조를 분석하는 활동이 수업의 중심이다.",
      student_target_level: {
        ai_usage: "L2",
        activity_type: "L2",
        ai_ethics: "L3",
        overall_level: "Level 2 (문제해결)",
      },
      badge: {
        name_ko: "AI 반론 검증 토론가",
        name_en: "AI Counter-Argument Verifier",
        description:
          "생성형 AI가 제시한 반론의 사실·논리 오류를 식별하고, 근거에 기반해 자신의 정치적 판단을 수정·보완할 수 있음을 인증합니다.",
        criteria: [
          "판단 봉인 노트 4회 이상 제출",
          "AI 반론 검증 로그 작성 (출처 확인 포함)",
          "최종 정책 토론 참여 및 재검토 성찰문 제출",
          "AI 사용 윤리 서약 및 사용 내역 공개",
        ],
      },
      keywords: ["정치적판단", "AI반론", "팩트체크", "숙의민주주의", "토론"],
    },
    pedagogy: {
      problem_definition:
        "기존 정치학 수업은 이론 학습과 일회성 토론에 머물러 학생이 자신의 판단을 체계적으로 검증·수정하는 경험이 부족했다. 생성형 AI는 즉각적인 반론을 제공할 수 있으나 오류와 편향도 함께 담고 있어, 이를 검증하는 과정 자체를 학습 활동으로 설계할 필요가 있다.",
      linkage_models: ["판단 검증 모델"],
      linkage_workflow: "판단 봉인 → AI 반론 → 근거 검증 → 재검토",
      integrated_outcome:
        "정치 쟁점에 대해 자신의 입장을 근거와 함께 제시하고, AI 반론을 비판적으로 검증하여 더 정교한 판단으로 발전시키는 숙의 역량을 기른다.",
      module_summary: "4개 쟁점 모듈 × 3주, AI 활동 12주 24시간",
      weekly_topics: [
        { week: "1주", topic: "오리엔테이션: 정치적 판단이란 무엇인가", core_question_or_activity: "AI 사용 윤리 서약, 판단 봉인 노트 작성법 실습" },
        { week: "2주", topic: "생성형 AI의 작동 원리와 한계", core_question_or_activity: "AI는 왜 그럴듯한 오답을 만드는가? 환각 사례 분석" },
        { week: "3주", topic: "근거와 출처 검증 방법론", core_question_or_activity: "1차 자료·통계 출처 추적 실습" },
        { week: "4~6주", topic: "모듈 1: 선거제도 개혁", core_question_or_activity: "판단 봉인 → AI 반론 요청 → 반론 검증 로그 작성" },
        { week: "7주", topic: "중간 성찰", core_question_or_activity: "판단 변화 추적표 동료 피드백" },
        { week: "8주", topic: "중간고사", core_question_or_activity: "판단 검증 서술형 평가" },
        { week: "9~11주", topic: "모듈 2: 지방소멸과 균형발전", core_question_or_activity: "AI 반론의 가치 전제 분석" },
        { week: "12~14주", topic: "모듈 3: 외교·안보 쟁점", core_question_or_activity: "상반된 AI 응답 비교 및 근거 재구성" },
        { week: "15주", topic: "최종 정책 토론 및 재검토 발표", core_question_or_activity: "봉인 판단과 최종 판단 비교 성찰" },
      ],
      ai_tools_used: ["ChatGPT (무료 버전)", "Claude (무료 버전)", "Perplexity (출처 확인용)", "Google NotebookLM"],
      student_artifacts: ["판단 봉인 노트", "AI 반론 검증 로그", "판단 변화 추적표", "재검토 성찰문", "최종 정책 토론 발표 자료"],
    },
    assessment: {
      semester_weights: [
        { item: "출석", weight: 10 },
        { item: "중간고사", weight: 20 },
        { item: "AI 반론 검증 로그", weight: 25 },
        { item: "최종 토론 및 성찰문", weight: 30 },
        { item: "동료 피드백", weight: 15 },
      ],
      rubric_aix_ratio: 40,
      semester_aix_estimated_ratio: 28,
      ai_feedback_policy:
        "AI는 반론과 쟁점 정리를 제공하는 보조 역할만 담당하고, 판단의 타당성과 근거 검증에 대한 평가 및 피드백은 교수자가 직접 수행한다.",
      ethics_security_rules: [
        "AI 사용 시 프롬프트와 응답 원문을 검증 로그에 첨부",
        "AI 응답을 인용할 때 반드시 원 출처를 별도로 확인",
        "개인정보·타인의 실명 의견을 AI에 입력 금지",
        "AI 생성 문장을 자신의 판단으로 제출하는 행위 금지",
      ],
    },
    curriculum_roadmap: {
      prereq_courses: ["정치학개론", "정치학 연구방법론"],
      parallel_courses: ["한국정치론", "공공정책론"],
      advanced_courses: ["정치외교 캡스톤디자인", "데이터로 보는 여론과 선거"],
    },
    admin_qa: {
      external_review_score: 48,
      external_review_summary: "판단 봉인 절차가 AI 의존을 효과적으로 억제함. 검증 로그 서식의 표준화 권고.",
      faculty_competency_score: 82,
      faculty_training_count: 3,
      data_warnings: ["자문의견서 작성일이 '2027-11-20'으로 기재되어 오기 가능성 있음"],
    },
  },
  {
    id: "c4e8a1f2-6b3d-4f7a-8e2c-5d9b0a7f3e02",
    report_id: "2026-AIX-SOC-002",
    created_at: "2026-12-02T10:00:00+09:00",
    updated_at: "2026-12-06T11:10:00+09:00",
    is_published: true,
    course_info: {
      dev_type: "AI-X 교과목 신규 개발",
      operation_status: "설계 완료(개설 예정형)",
      college: "사회과학대학",
      department: "사회복지학부",
      course_name_ko: "AI 활용 사회복지 실천과 사례관리",
      course_name_en: "AI-Assisted Social Work Practice and Case Management",
      course_code: null,
      course_category: "전공선택",
      credits: 3,
      theory_hours: 2,
      practice_hours: 2,
      target_grade_sem: "2~3학년 1학기",
      operated_sem: null,
      scheduled_sem: "2027-1",
      professor_name: "이○○",
      professor_email: null,
      teaching_methods: ["미니강의", "사례기반학습(CBL)", "팀 프로젝트", "역할극"],
    },
    aix_profile: {
      aix_types: ["AI 활용형", "AI 이해형"],
      aix_type_rationale:
        "공공 복지 통계와 가상 사례를 AI로 확장·요약해 욕구 사정과 서비스 계획 수립을 보조하도록 설계했다. AI의 작동 원리와 복지 현장 적용 시 윤리적 위험을 함께 다루어 이해형 요소를 포함한다.",
      student_target_level: {
        ai_usage: "L2",
        activity_type: "L1",
        ai_ethics: "L2",
        overall_level: "L2 Apply",
      },
      badge: {
        name_ko: "AI 사례관리 실천가",
        name_en: "AI-Assisted Case Manager",
        description:
          "AI 도구를 활용해 복지 데이터를 분석하고 사례관리 계획을 수립하되, 클라이언트 권리와 개인정보 보호 원칙을 준수할 수 있음을 인증합니다.",
        criteria: [
          "가상 사례 기반 AI 사정 보고서 2건 제출",
          "공공 복지 데이터 분석 팀 프로젝트 완료",
          "AI 활용 윤리 체크리스트 작성",
        ],
      },
      keywords: ["사례관리", "복지데이터", "욕구사정", "개인정보보호", "AI윤리"],
    },
    pedagogy: {
      problem_definition:
        "사회복지 실천 교육은 사례 분석과 실습에 집중하지만 지역 복지 데이터를 활용한 근거 기반 실천 훈련은 부족했다. 현장에서 AI 기반 위기가구 발굴과 상담 기록 보조가 확산되고 있어 예비 사회복지사가 이를 비판적으로 활용하는 역량이 요구된다.",
      linkage_models: ["데이터 확장", "과제 보조", "개념 보완"],
      linkage_workflow: "사례 이해 → AI 데이터 확장 → 사정·계획 수립 → 윤리 점검",
      integrated_outcome:
        "AI를 활용해 복지 욕구를 다층적으로 사정하고 서비스 계획을 수립하되, 클라이언트 중심 가치와 개인정보 보호 원칙에 따라 AI 결과를 검토·보완하는 실천 역량을 기른다.",
      module_summary: "5개 단원 × 2~3주, AI 활동 10주 20시간",
      weekly_topics: [
        { week: "1주", topic: "과목 소개와 사회복지 현장의 AI", core_question_or_activity: "AI 위기가구 발굴 시스템 사례 토의" },
        { week: "2~3주", topic: "생성형 AI 기초와 개인정보 보호", core_question_or_activity: "가명 처리 실습, AI 입력 금지 정보 분류" },
        { week: "4~6주", topic: "단원 1: 지역 복지 데이터 확장", core_question_or_activity: "공공데이터포털 통계를 AI로 요약·시각화" },
        { week: "7주", topic: "단원 2: AI 보조 욕구 사정", core_question_or_activity: "가상 사례 사정 보고서 초안 작성" },
        { week: "8주", topic: "중간 평가", core_question_or_activity: "사정 보고서 1차 제출" },
        { week: "9~11주", topic: "단원 3: 서비스 계획과 자원 연계", core_question_or_activity: "AI 제안 계획의 현실성 검토 역할극" },
        { week: "12~13주", topic: "단원 4: 개념 보완과 이론 연결", core_question_or_activity: "AI 설명과 교재 이론 비교 정리" },
        { week: "14~15주", topic: "단원 5: 팀 프로젝트 발표", core_question_or_activity: "AI 활용 사례관리 계획 발표 및 윤리 점검" },
      ],
      ai_tools_used: ["ChatGPT (무료 버전)", "Google Gemini", "Microsoft Copilot", "공공데이터포털 + 스프레드시트"],
      student_artifacts: ["AI 사정 보고서", "지역 복지 데이터 요약 리포트", "AI 활용 윤리 체크리스트", "팀 사례관리 계획서"],
    },
    assessment: {
      semester_weights: [
        { item: "출석 및 참여", weight: 10 },
        { item: "중간 사정 보고서", weight: 25 },
        { item: "팀 프로젝트", weight: 35 },
        { item: "윤리 체크리스트·성찰", weight: 15 },
        { item: "기말 과제", weight: 15 },
      ],
      rubric_aix_ratio: 35,
      semester_aix_estimated_ratio: 25,
      ai_feedback_policy:
        "AI는 데이터 요약과 초안 피드백을 보조하고, 사정의 적절성·윤리 판단에 대한 최종 피드백은 교수자와 현장 전문가가 담당한다.",
      ethics_security_rules: [
        "실제 클라이언트 정보는 AI에 입력하지 않고 가상·가명 사례만 사용",
        "AI 산출물은 반드시 교재·법령 근거로 교차 확인",
        "AI 사용 범위와 프롬프트를 과제물에 명시",
      ],
    },
    curriculum_roadmap: {
      prereq_courses: ["사회복지개론", "인간행동과 사회환경"],
      parallel_courses: ["사회복지실천론", "사회복지조사론"],
      advanced_courses: ["사례관리론", "사회복지현장실습", "지역사회복지 캡스톤"],
    },
    admin_qa: {
      external_review_score: 40,
      external_review_summary: "데이터 확장 활동의 구체적 데이터셋 명시가 필요함.",
      faculty_competency_score: null,
      faculty_training_count: 2,
      data_warnings: [
        "본문 표 II-1.1의 실습 시수(2)와 부록 1 강의계획서의 실습 시수(1)가 불일치",
        "정량 자가진단 점수 미첨부",
      ],
    },
  },
];
