# GNU-AXIS

경상국립대학교 AI-X 교과목 소개 및 가이드 웹앱. 요구사항은 [prd.md](./prd.md)를 따릅니다.

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## 구조 (Sprint 1)

| 경로 | 내용 |
| --- | --- |
| `types/course.ts` | PRD §3 `CourseRecord` 스키마, 공개용 `PublicCourse` (admin_qa 제외) |
| `data/sampleCourses.ts` | Mock 데이터 2건 (정치외교학과·사회복지학부, 레이아웃 검증용 예시 값) |
| `lib/courses.ts` | 데이터 접근 계층. 공개 레코드에서 `admin_qa` 제거. Sprint 2에서 Supabase로 교체 |
| `app/page.tsx` | 메인 탐색 화면 (검색, 5종 필터, 카드 그리드) |
| `app/courses/[id]` | 교과목 상세 화면 + 개별 A4 인쇄 |
| `components/PrintGuidebook.tsx` | 인쇄 전용 표지 → 목차 → 교과목 시트 (현재 필터 결과 기준) |
| `app/globals.css` | `@page` A4 규격 및 `@media print` 규칙 |

인쇄는 브라우저 인쇄 대화상자에서 **배경 그래픽** 옵션을 켜면 표지 색상까지 그대로 출력됩니다.
