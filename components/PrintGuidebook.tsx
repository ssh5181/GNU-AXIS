import type { PublicCourse } from "@/types/course";
import { SITE } from "@/lib/site";
import { courseStats, sortForGuidebook, statusShort } from "@/lib/courseUtils";
import CourseSheet from "./CourseSheet";
import { GNULogo } from "./GNULogo";
import AxisPrintPage from "./AxisPrintPage";

/** 인쇄 전용 DOM: 표지 → AXIS 교육체계 → 단과대학별 목차 → 교과목별 상세 시트. 화면에서는 숨김. */
export default function PrintGuidebook({ courses, filtered }: { courses: PublicCourse[]; filtered: boolean }) {
  const sorted = sortForGuidebook(courses);
  const stats = courseStats(sorted);

  const byCollege = new Map<string, PublicCourse[]>();
  sorted.forEach((c) => {
    const list = byCollege.get(c.course_info.college) ?? [];
    list.push(c);
    byCollege.set(c.course_info.college, list);
  });

  return (
    <div className="print-only hidden print:block">
      {/* 1. 표지 */}
      <section className="cover break-after-page flex flex-col justify-between bg-gnu-blue p-[18mm] text-white">
        <div>
          {/* 색 면 위: 흰색 고정 엠블럼 (인쇄는 테마 대응 버전을 쓰지 않는다) */}
          <GNULogo variant="emblem-c" tone="white" className="mb-4 h-[18mm] w-[18mm]" />
          <p className="text-[12pt] tracking-widest text-white/80">{SITE.university}</p>
          <p className="mt-1 text-[11pt] font-semibold text-white">{SITE.name}</p>
        </div>
        <div>
          <h1 className="text-[34pt] font-extrabold leading-tight">
            AI-X 교과목
            <br />
            가이드북
          </h1>
          <p className="mt-4 text-[12pt] text-white/85">전공과 AI를 잇는 교과목 안내서</p>
        </div>
        <dl className="grid grid-cols-3 gap-4 border-t border-white/40 pt-6 text-[10pt]">
          <div>
            <dt className="text-white/75">발행 학기</dt>
            <dd className="mt-1 text-[14pt] font-bold">{SITE.edition}</dd>
          </div>
          <div>
            <dt className="text-white/75">수록 교과목</dt>
            <dd className="mt-1 text-[14pt] font-bold">{stats.total}개</dd>
          </div>
          <div>
            <dt className="text-white/75">참여 단과대학</dt>
            <dd className="mt-1 text-[14pt] font-bold">{stats.colleges}개</dd>
          </div>
        </dl>
      </section>

      {/* 2. AXIS 교육체계 소개 */}
      <AxisPrintPage />

      {/* 3. 목차 */}
      <section className="break-after-page text-[10pt] text-gnu-grey">
        <h2 className="border-b-2 border-gnu-blue pb-2 text-[18pt] font-extrabold text-gnu-blue">목차</h2>
        {filtered && <p className="mt-2 text-[8.5pt] text-gnu-grey/70">※ 웹앱에서 선택한 필터 조건에 해당하는 교과목만 수록했습니다.</p>}
        {Array.from(byCollege.entries()).map(([college, list]) => (
          <div key={college} className="mt-4 break-inside-avoid">
            <h3 className="mb-1 text-[11pt] font-bold text-gnu-blue">{college}</h3>
            <table className="sheet-table">
              <thead>
                <tr>
                  <th className="w-10">No.</th>
                  <th className="w-28">학과</th>
                  <th>교과목명</th>
                  <th className="w-40">AI-X 유형</th>
                  <th className="w-14">상태</th>
                </tr>
              </thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id}>
                    <td className="text-center">{String(sorted.indexOf(c) + 1).padStart(2, "0")}</td>
                    <td>{c.course_info.department}</td>
                    <td className="font-semibold">{c.course_info.course_name_ko}</td>
                    <td>{c.aix_profile.aix_types.join(", ")}</td>
                    <td className="text-center">{statusShort(c.course_info.operation_status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </section>

      {/* 4. 교과목별 상세 시트 */}
      {sorted.map((c, i) => (
        <CourseSheet key={c.id} course={c} index={i} />
      ))}
    </div>
  );
}
