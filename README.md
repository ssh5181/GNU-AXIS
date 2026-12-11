# GNU-AXIS

경상국립대학교 AI-X 교과목 소개 및 가이드 웹앱. 요구사항은 [prd.md](./prd.md)를 따릅니다.

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm test        # Vitest (단과대학 순서 정렬 등)
```

## 환경 변수

`.env.example`을 `.env.local`로 복사해 채웁니다. Supabase 변수가 없으면 공개 화면은 Sprint 1 Mock 데이터 2건으로 동작합니다(로컬 미리보기용).

| 변수 | 용도 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 공개 조회 (승인된 행만, `admin_qa` 컬럼 권한 없음) |
| `SUPABASE_SERVICE_ROLE_KEY` | 관리자 저장·수정·삭제, PDF Storage (서버 전용) |
| `GEMINI_API_KEY`, `GEMINI_MODEL`(선택, 기본 `gemini-3.5-flash`), `GEMINI_FALLBACK_MODEL`(선택, 기본 `gemini-3.5-flash-lite`) | 결과보고서 파싱 |
| `ADMIN_SECRET_PASSWORD` | `/admin` 로그인 |

## Supabase 준비 (최초 1회)

1. Supabase 프로젝트 생성
2. SQL Editor에서 [`supabase/migrations/20261211000000_courses.sql`](./supabase/migrations/20261211000000_courses.sql) 실행 → `courses` 테이블, RLS·컬럼 권한, 비공개 `reports` Storage 버킷 생성
3. Project Settings → API의 URL·anon key·service_role key를 환경 변수에 입력

## 관리자 흐름 (Sprint 2)

1. `/admin` 로그인 → PDF 끌어다 놓기 (여러 건 가능)
2. 브라우저가 PDF를 Storage `reports` 버킷에 서명 URL로 직접 업로드 (Vercel 4.5MB 요청 제한 회피)
3. `/api/parse-report`가 PDF를 Gemini Files API로 넘기고 PRD §4 시스템 프롬프트 + JSON 스키마(Structured Output)로 추출 → **비공개 초안**으로 저장
4. 검수 화면(`/admin/courses/[id]`)에서 노란 경고 배너 확인, 원본 PDF와 나란히 보며 수정 → **[임시 저장]** 또는 **[승인 및 웹앱 반영]**
5. 승인·공개 토글·삭제 시 공개 화면 캐시(`courses` 태그)가 즉시 갱신됨

## 구조

| 경로 | 내용 |
| --- | --- |
| `types/course.ts` | PRD §3 `CourseRecord` 스키마, 공개용 `PublicCourse` (admin_qa 제외) |
| `data/sampleCourses.ts` | Mock 데이터 2건 (정치외교학과·사회복지학부, 레이아웃 검증용 예시 값) |
| `lib/courses.ts` | 공개 데이터 접근 계층 (Supabase anon, `use cache` + `courses` 태그). `admin_qa` 제거 |
| `lib/adminCourses.ts` | 관리자 CRUD (service_role) |
| `lib/gemini.ts`, `lib/parsePrompt.ts`, `lib/courseSchema.ts` | Gemini 파싱, PRD §4 프롬프트, 응답 JSON 스키마 |
| `lib/collegeOrder.ts` | 단과대학·학과 공식 순서 목록 (2027학년도 대학 정원표, 학칙 별표 1). **순서의 유일한 원본**: 새 학년도 정원표가 나오면 이 파일만 고친다 |
| `lib/collegeOrderUtils.ts` | 공식 순서 정렬 유틸 (공백·`*` 무시, 전공명은 학부 자리, 목록에 없는 대학은 뒤에 가나다순) |
| `lib/normalize.ts` | 파싱·폼 결과 정규화, 승인 필수 항목 검사 |
| `lib/adminAuth.ts` | 비밀번호 로그인, HMAC 서명 쿠키 세션(12시간) |
| `app/admin`, `components/admin` | 업로드·검수 게이트·교과목 관리 UI |
| `app/api/parse-report` | PDF 파싱 엔드포인트 |
| `supabase/migrations` | DB 스키마 |
| `app/page.tsx` | 메인 탐색 화면 (검색, 5종 필터, 카드 그리드) |
| `app/courses/[id]` | 교과목 상세 화면 + 개별 A4 인쇄 |
| `components/PrintGuidebook.tsx` | 인쇄 전용 표지 → 목차 → 교과목 시트 (현재 필터 결과 기준) |
| `app/globals.css` | `@page` A4 규격 및 `@media print` 규칙 |

인쇄는 브라우저 인쇄 대화상자에서 **배경 그래픽** 옵션을 켜면 표지 색상까지 그대로 출력됩니다.

## 단과대학·학과 정렬

메인 목록, 단과대학 필터, 인쇄 목차·상세 시트, `/admin` 목록은 모두 `lib/collegeOrder.ts`의 공식 순서(단과대학 → 학과 → 교과목명 가나다)로 나옵니다. DB에서는 정렬하지 않고 읽어 온 뒤 정렬하므로 이미 저장된 데이터도 같은 순서입니다. PDF 파싱 결과나 편집 화면에서 단과대학 이름이 목록에 없으면 경고만 표시하고 저장·공개는 막지 않습니다.
