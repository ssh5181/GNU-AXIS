import type { PublicCourse } from "@/types/course";
import { courseStats, sortForGuidebook, statusShort } from "@/lib/courseUtils";
import CourseSheet from "./CourseSheet";
import GuidebookCover, { GuidebookBackCover } from "./GuidebookCover";
import Jinu from "./Jinu";
import { collegeJinu } from "@/lib/jinu";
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
      <GuidebookCover total={stats.total} colleges={stats.colleges} />

      {/* 2. AXIS 교육체계 소개 */}
      <AxisPrintPage />

      {/* 3. 목차 */}
      <section className="break-after-page text-[10pt] text-gnu-grey">
        <h2 className="border-b-2 border-gnu-blue pb-2 text-[18pt] font-extrabold text-gnu-blue">목차</h2>
        {filtered && <p className="mt-2 text-[8.5pt] text-gnu-grey/70">※ 웹앱에서 선택한 필터 조건에 해당하는 교과목만 수록했습니다.</p>}
        {Array.from(byCollege.entries()).map(([college, list]) => {
          const jinu = collegeJinu(college);
          return (
          <div key={college} className="mt-4 break-inside-avoid">
            {/* 단과대학 머리말: 매뉴얼의 단과대학별 지누 응용동작 (없는 대학은 글자만) */}
            <h3 className="mb-1 flex items-end gap-[2mm] text-[11pt] font-bold text-gnu-blue">
              {jinu && <Jinu pose={jinu} eager className="h-[12mm] w-auto" />}
              {college}
            </h3>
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
          );
        })}
      </section>

      {/* 4. 교과목별 상세 시트 */}
      {sorted.map((c, i) => (
        <CourseSheet key={c.id} course={c} index={i} />
      ))}

      {/* 5. 마지막 쪽 */}
      <GuidebookBackCover />
    </div>
  );
}
