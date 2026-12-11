# [PRD] 경상국립대학교 AI-X 교과목 소개 및 가이드 웹앱 (GNU-AXIS)

## 1. 프로젝트 개요 (Project Overview)
* **프로젝트명:** GNU-AXIS (경상국립대학교 AI-X 교과목 소개 및 가이드 웹앱)
* **목적:** 국립대학육성사업으로 개발·인증된 경상국립대학교 AI-X 교과목 결과보고서(초기 58건 및 향후 학기별 추가분)를 PDF 업로드만으로 자동 구조화하여 DB에 누적하고, 재학생·교원·외부 관계자가 인터랙티브하게 탐색 및 **A4 규격 가이드북 PDF로 즉시 인쇄**할 수 있는 웹 애플리케이션 구축.
* **핵심 워크플로우:**
  1. `[관리자]` 결과보고서 PDF 업로드 (`/admin`)
  2. `[AI 파싱]` Gemini API가 표준 JSON 스키마대로 메타데이터 추출 + 문서 내 오기/불일치 자동 경고(`data_warnings`)
  3. `[검수 게이트]` 관리자가 추출 결과 및 경고 확인·수정 후 **[승인 및 DB 반영]**
  4. `[공개 웹앱]` 메인 탐색 화면, 교과목 상세 뷰, 통계 대시보드 자동 업데이트
  5. `[A4 인쇄]` 브라우저 인쇄(`@media print`)로 표지·목차·교과목별 A4 가이드북 PDF 즉시 출력

---

## 2. 권장 기술 스택 (Tech Stack)
* **Framework:** Next.js 14+ (App Router, TypeScript)
* **Styling & Print:** Tailwind CSS + `@media print` 전용 A4 조판 스타일시트
* **Database & Auth:** Supabase (PostgreSQL — `courses` 테이블 JSONB/컬럼 하이브리드 저장)
* **AI Parsing Engine:** Google Gemini API (`@google/genai`, `gemini-2.5-pro` 또는 `gemini-2.5-flash` + Structured Outputs `responseSchema`)
* **Deployment:** GitHub 연동 Vercel 자동 배포
* **Environment Variables (Vercel 설정):**
  * `GEMINI_API_KEY`: PDF 파싱용 Gemini API 키
  * `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`: DB 연동
  * `ADMIN_SECRET_PASSWORD`: `/admin` 페이지 접근 제어용 비밀번호

---

## 3. 확정 데이터 스키마 (TypeScript Interface)
실증·운영형(운영 완료)과 사전 설계형(개설 예정) 보고서를 모두 수용하며, 개인정보(PII)는 원천 배제합니다.

```typescript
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
    college: string; // 단과대학 (예: "사회과학대학")
    department: string; // 학과/학부 (예: "정치외교학과", "사회복지학부")
    course_name_ko: string;
    course_name_en: string | null;
    course_code: string | null; // 사전 설계형일 경우 null 허용
    course_category: string; // 예: "전공선택", "전공필수", "교양"
    credits: number; // 학점 (예: 3)
    theory_hours: number | null; // 이론 시수
    practice_hours: number | null; // 실습 시수
    target_grade_sem: string; // 예: "3학년 2학기", "2~3학년 1학기"
    operated_sem: string | null; // 시범 운영 학기 (예: "2026-2", 설계형은 null)
    scheduled_sem: string; // 정규 개설 편성 학기 (예: "2027-2", "2027-1")
    professor_name: string;
    professor_email: string | null;
    teaching_methods: string[]; // 예: ["미니강의", "질의기반학습(QBL)", "동료 피드백"]
  };

  // 2. AI-X 유형 및 역량·디지털 배지
  aix_profile: {
    aix_types: AixType[]; // 복수 선택 가능 (주유형 먼저 배치)
    aix_type_rationale: string; // 유형 진단 핵심 근거 (2~3문장 요약)
    student_target_level: {
      ai_usage: LevelType; // AI활용도
      activity_type: LevelType; // 활동유형
      ai_ethics: LevelType; // AI윤리
      overall_level: string; // 예: "Level 2 (문제해결)", "L2 Apply"
    };
    badge: {
      name_ko: string;
      name_en: string | null;
      description: string;
      criteria: string[]; // 취득 조건 목록
    };
    keywords: string[]; // 검색 및 태그용 키워드 (해시태그 포함, # 제거 후 정규화)
  };

  // 3. 전공-AI 연계 설계 및 수업 모듈
  pedagogy: {
    problem_definition: string; // 기존 전공 교육의 한계 및 AI 도입 필요성 (2~3문장)
    linkage_models: string[]; // 복수 모델 허용 (예: ["판단 검증 모델"] 또는 ["데이터 확장", "과제 보조", "개념 보완"])
    linkage_workflow: string; // 핵심 절차 요약 (예: "봉인 → AI 반론 → 재검토")
    integrated_outcome: string; // 통합 학습성과 요약
    module_summary: string; // 모듈 구성 요약 (예: "6개 단원 × 2주(6시간), AI 활동 12주 24시간")
    weekly_topics: Array<{
      week: string; // 예: "1주" 또는 "5~8주"
      topic: string;
      core_question_or_activity: string;
    }>;
    ai_tools_used: string[]; // 활용 AI 도구 및 무료 대체 도구
    student_artifacts: string[]; // 핵심 산출물 및 과정 증빙 서식
  };

  // 4. 평가 체계 및 AI 윤리 규칙
  assessment: {
    semester_weights: Array<{ item: string; weight: number }>; // 학기 성적 구성
    rubric_aix_ratio: number | null; // 루브릭 내 AI·검증·윤리 비중(%)
    semester_aix_estimated_ratio: number | null; // 학기 전체 환산 AI 평가 비중(%)
    ai_feedback_policy: string; // 교수자-AI 피드백 역할 분담
    ethics_security_rules: string[]; // 필수 AI 사용 규칙 및 보안 수칙
  };

  // 5. 학과 교육과정 로드맵
  curriculum_roadmap: {
    prereq_courses: string[]; // 선수/기초 교과목 또는 영역
    parallel_courses: string[]; // 병행·연계 교과목
    advanced_courses: string[]; // 후수 심화·캡스톤 교과목 또는 영역
  };

  // 6. [관리자 전용 — 대외 공개 및 A4 인쇄 시 제외]
  admin_qa: {
    external_review_score: number | null; // 예: 48, 40 (50점 만점)
    external_review_summary: string | null; // 자문 핵심 의견 (자문위원 연락처 등 PII 절대 제외)
    faculty_competency_score: number | null; // 자가진단 종합점수 (정량 미첨부 시 null)
    faculty_training_count: number; // 워크숍·특강 이수 건수
    data_warnings: string[]; // AI가 자동 탐지한 문서 내 오기·불일치·누락 경고 목록
  };
}
```

---

## 4. Gemini API PDF 파싱 시스템 프롬프트 (`/api/parse-report`)
백엔드에서 업로드된 PDF를 Gemini API에 전달할 때 사용하는 **필수 시스템 프롬프트**입니다.

```text
당신은 경상국립대학교 AI-X 교과목 개발 및 인증 연구 결과보고서(PDF)를 분석하여 지정된 JSON 스키마로 정확하게 변환하는 데이터 아키텍트입니다.

[엄격한 추출 및 방어 규칙]
1. 부록 노이즈 원천 차단 (CRITICAL):
   - 본문(요약, I~III장), 부록 1(강의계획서·과제지), 부록 2의 1~4번 항목(자문위원 평가표 및 종합의견), 부록 3(이수 실적표), 부록 4(디지털 배지)까지만 분석한다.
   - 부록 2 자문의견서 서명란 이후에 첨부된 외부 전문가의 특강 PPT, 참고 슬라이드, 논문 원문 등은 교과목 내용이 아니므로 일체 무시한다. (특강 자료의 용어가 교과목 키워드나 모듈에 섞여 들어가지 않도록 철저히 차단할 것)

2. 개인정보(PII) 원천 배제:
   - 자문위원의 전화번호, 이메일, 서명, 담당 교원의 직번, 수료증 내 개인 식별 정보는 절대 추출하지 않는다.

3. 문서 내 상충 정보 우선순위 (Ground Truth):
   - 학점·시수·개설학기·수업방식: [본문 표 II-1.1] > [부록 1 강의계획서] > [부록 2 개요표] 순으로 우선 추출한다.
   - 초기 계획서(부록 1)보다 실제 운영 및 자문 반영 후 확정된 [본문 II장]의 내용을 최우선으로 채택한다.
   - 학생 목표 역량 수준(L1~L3): [부록 2 체크박스]를 우선 확인하되, 공란일 경우 [본문 표 II-5.1] 또는 [부록 4 디지털 배지 수준]에서 보완 추출한다.

4. 운영 상태 판별 및 Nullable 처리:
   - 실제 학기 운영 기록(수강생 수, 실제 산출물 사례 등)이 있으면 `operation_status`를 "운영 완료(실증형)"으로, 향후 개설 예정 설계안이면 "설계 완료(개설 예정형)"으로 분류한다.
   - 사전 설계형 보고서에서 학수번호, 교원 이메일, 정량 자가진단 점수 등이 미기재된 경우 억지로 추측하지 말고 `null`로 반환한다.

5. 평가 비중 환산:
   - 학기 성적 구성(`semester_weights`)과 루브릭 내 AI·검증·윤리 영역 비중(`rubric_aix_ratio`)을 구분해 추출하고, 학기 전체 기준 환산 비중(`semester_aix_estimated_ratio`)을 계산한다.

6. 데이터 이상치·오기 자동 탐지 (`admin_qa.data_warnings`):
   - 본문과 부록 간 시수 불일치, 자문의견서 작성일 오기(예: 2027년 오타), 체크박스 누락, 정량 자가진단 점수 미첨부 등 행정 검수가 필요한 사항을 발견하면 `data_warnings` 배열에 구체적으로 기록한다.
```

---

## 5. 화면 설계 (UI/UX Specification)

### 5.1. 메인 탐색 화면 (`/`)
* **히어로 헤더:** GNU-AXIS 브랜딩, 전체 누적 교과목 수 / 참여 단과대학 수 / 디지털 배지 연계 수 요약 배지, 우측 상단 **`[A4 가이드북 인쇄]`** 버튼 및 `[관리자]` 링크.
* **다중 필터 바 (Faceted Search):**
  * 텍스트 검색 (교과목명, 학과, 교수명, 키워드)
  * 드롭다운/칩 필터: 단과대학, AI-X 유형(이해/활용/분석/창작·설계), 목표 역량 수준(L1/L2/L3), 운영 상태(실증형/설계형), 개설 학기
* **교과목 카드 그리드 (3열 반응형):**
  * 카드 표시 항목: 단과대학·학과 뱃지, AI-X 유형 태그, 교과목명(국/영문), 학점/시수, 담당교원, 핵심 연계 모델명, 연계 디지털 배지명, 키워드 3~4개.
* **통계 대시보드 탭 (선택):** 단과대학별 분포 및 AI-X 유형별 비율 차트(Recharts 등 활용).

### 5.2. 교과목 상세 화면 (`/courses/[id]` 또는 슬라이드오버 모달)
* **상단 요약:** 학사 정보, AI-X 유형 및 진단 근거, 학생 목표 역량 수준(L1~L3 시각화).
* **전공-AI 연계 설계:** 문제 정의 → 연계 모델 및 핵심 절차(`봉인 → 반론 → 재검토` 등 시각적 스텝 표시) → 통합 학습성과.
* **주차별 모듈 & 도구:** 15주 수업 계획 아코디언/표, 활용 AI 도구 및 무료 대체 도구, 학생 산출물.
* **평가 & 윤리:** 성적 구성 바 차트, AI 평가 비중, 필수 AI 윤리·보안 수칙.
* **디지털 배지 & 로드맵:** 배지 카드 UI(취득 조건 포함) 및 선수 → 본 과목 → 후수 이수 체계도.
* **개별 인쇄 버튼:** 해당 교과목만 A4 1~2페이지로 바로 인쇄하는 버튼 제공.

### 5.3. 관리자 업로드 및 검수 게이트 (`/admin`)
* **인증:** 간단한 비밀번호 입력(`ADMIN_SECRET_PASSWORD`) 후 세션 유지.
* **PDF 업로드 존:** 드래그 앤 드롭(단건 또는 다건), 파싱 진행 상태 프로그레스 바.
* **검수 에디터 (핵심 기능):**
  * 상단에 `admin_qa.data_warnings`를 **노란색 경고 배너**로 강조 표시.
  * 좌측/상단에서 추출된 JSON 필드를 폼(Form) 형태로 즉시 수정 가능.
  * **[임시 저장]** 또는 **[승인 및 웹앱 반영 (`is_published: true`)]** 버튼 클릭 시 DB 저장.
* **등록 교과목 관리 테이블:** 기존 등록된 교과목 목록 조회, 수정, 공개/비공개 토글, 삭제.

---

## 6. A4 가이드북 PDF 인쇄 설계 명세 (`@media print`)
웹앱에서 **`[A4 가이드북 인쇄]`** 버튼을 누르면 `window.print()`가 실행되며, 아래 CSS 규칙이 적용되어 출판물 수준의 A4 PDF로 출력됩니다.

* **용지 및 여백 설정:**
  ```css
  @page {
    size: A4 portrait;
    margin: 15mm 14mm 15mm 14mm;
  }
  ```
* **인쇄 시 숨김 처리 (`print:hidden`):** 내비게이션 바, 검색창, 필터 버튼, 관리자 링크, 인터랙티브 버튼 일체 숨김.
* **인쇄 전용 레이아웃 (`hidden print:block`):**
  1. **가이드북 표지 (1페이지):** 경상국립대학교 GNU-AXIS AI-X 교과목 가이드북 타이틀, 발행 학기, 총 수록 교과목 수, `break-after: page`.
  2. **단과대학별 목차 (2페이지):** 현재 필터링된(또는 전체) 교과목의 단과대학·학과·교과목명·유형 목록, `break-after: page`.
  3. **교과목별 상세 시트 (교과목당 A4 1~2페이지):**
     * 각 교과목 시작 전 `break-before: page` 적용.
     * 표, 카드, 평가 루브릭 박스에는 `break-inside: avoid`를 적용해 페이지 중간에서 표가 잘리지 않도록 방지.
     * 배경색과 뱃지 색상이 인쇄 시 사라지지 않도록 `print-color-adjust: exact; -webkit-print-color-adjust: exact;` 적용.
     * `admin_qa` 영역(외부 자문 점수, 경고 메시지 등)은 인쇄 DOM에서 완전히 제외.

---

## 7. Claude 개발 진행 순서 (3-Sprint Plan)
1. **Sprint 1 (프론트엔드 & A4 인쇄):** Next.js 프로젝트 세팅, `CourseRecord` 타입 정의, 샘플 JSON 2건(정치외교학과·사회복지학부)을 Mock 데이터로 연결해 메인 탐색 화면, 상세 뷰, `@media print` A4 가이드북 인쇄 레이아웃 완성.
2. **Sprint 2 (DB & AI 파싱 백엔드):** Supabase 테이블 생성 및 연동, `/api/parse-report` Gemini API 엔드포인트 구현, `/admin` 업로드 및 검수 게이트 UI 구현.
3. **Sprint 3 (최적화 & 배포):** Vercel 환경변수 연동, 다중 PDF 업로드 테스트, A4 인쇄 여백·페이지 나눔 미세 조정 후 최종 배포.