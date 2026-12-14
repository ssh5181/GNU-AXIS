import type { PublicCourse } from "@/types/course";
import { hoursLabel, semesterLabel, workflowSteps } from "@/lib/courseUtils";
import { AixTypeTag, LevelMeter, StatusTag } from "./Tags";
import { FEATURES } from "@/lib/site";

/**
 * A4 인쇄용 교과목 상세 시트 (교과목당 1~2페이지).
 * PublicCourse만 받으므로 admin_qa는 구조적으로 렌더링될 수 없다.
 */
export default function CourseSheet({ course, index }: { course: PublicCourse; index?: number }) {
  const ci = course.course_info;
  const ap = course.aix_profile;
  const pd = course.pedagogy;
  const as = course.assessment;
  const rm = course.curriculum_roadmap;

  return (
    <article className="sheet break-before-page text-[9.5pt] leading-snug text-gnu-grey">
      {/* 헤더 */}
      <header className="border-b-2 border-gnu-blue pb-2">
        <div className="flex items-center justify-between text-[8pt] text-gnu-grey/70">
          <span>
            {ci.college} · {ci.department}
          </span>
          <span>
            {index != null && `No. ${String(index + 1).padStart(2, "0")} · `}
            {course.report_id}
          </span>
        </div>
        <h2 className="mt-1 text-[16pt] font-extrabold text-gnu-blue">{ci.course_name_ko}</h2>
        {ci.course_name_en && <p className="text-[9pt] text-gnu-grey/70">{ci.course_name_en}</p>}
        <div className="mt-1.5 flex flex-wrap gap-1">
          <StatusTag status={ci.operation_status} />
          {ap.aix_types.map((t, i) => (
            <AixTypeTag key={t} type={t} primary={i === 0 && ap.aix_types.length > 1} />
          ))}
        </div>
      </header>

      {/* 학사 정보 */}
      <table className="sheet-table mt-3 break-inside-avoid">
        <tbody>
          <tr>
            <th>구분</th>
            <td>{ci.dev_type}</td>
            <th>이수구분</th>
            <td>{ci.course_category}</td>
          </tr>
          <tr>
            <th>학수번호</th>
            <td>{ci.course_code ?? "미정"}</td>
            <th>학점/시수</th>
            <td>{hoursLabel(course)}</td>
          </tr>
          <tr>
            <th>대상</th>
            <td>{ci.target_grade_sem}</td>
            <th>개설 학기</th>
            <td>
              {semesterLabel(ci.scheduled_sem)}
              {ci.operated_sem && <span className="text-gnu-grey/70"> (시범 {semesterLabel(ci.operated_sem)})</span>}
            </td>
          </tr>
          <tr>
            <th>담당교원</th>
            <td>{ci.professor_name}</td>
            <th>수업방식</th>
            <td>{ci.teaching_methods.join(", ")}</td>
          </tr>
        </tbody>
      </table>

      {/* 유형 진단 + 목표 수준 */}
      <section className="mt-3 grid grid-cols-[1fr_auto] gap-3 break-inside-avoid">
        <Box title="AI-X 유형 진단 근거">
          <p>{ap.aix_type_rationale}</p>
        </Box>
        <Box title={`학생 목표 역량 · ${ap.student_target_level.overall_level}`}>
          <div className="space-y-1">
            <LevelMeter label="AI활용도" level={ap.student_target_level.ai_usage} />
            <LevelMeter label="활동유형" level={ap.student_target_level.activity_type} />
            <LevelMeter label="AI윤리" level={ap.student_target_level.ai_ethics} />
          </div>
        </Box>
      </section>

      {/* 전공-AI 연계 */}
      <section className="mt-3 break-inside-avoid">
        <Box title={`전공-AI 연계 설계 · ${pd.linkage_models.join(" / ")}`}>
          <p>
            <b className="text-gnu-blue">문제 정의</b> {pd.problem_definition}
          </p>
          <ol className="my-2 flex flex-wrap items-center gap-1">
            {workflowSteps(pd.linkage_workflow).map((s, i, arr) => (
              <li key={s} className="flex items-center gap-1">
                <span className="rounded bg-gnu-blue px-2 py-0.5 text-[8.5pt] font-semibold text-white">
                  {i + 1}. {s}
                </span>
                {i < arr.length - 1 && <span className="text-gnu-blue">→</span>}
              </li>
            ))}
          </ol>
          <p>
            <b className="text-gnu-blue">통합 학습성과</b> {pd.integrated_outcome}
          </p>
        </Box>
      </section>

      {/* 주차별 모듈 */}
      <section className="mt-3">
        <h3 className="sheet-h3">주차별 수업 모듈 <span className="font-normal text-gnu-grey/70">· {pd.module_summary}</span></h3>
        <table className="sheet-table">
          <thead>
            <tr>
              <th className="w-14">주차</th>
              <th className="w-[38%]">주제</th>
              <th>핵심 질문 · AI 활동</th>
            </tr>
          </thead>
          <tbody>
            {pd.weekly_topics.map((w) => (
              <tr key={w.week} className="break-inside-avoid">
                <td className="text-center font-semibold">{w.week}</td>
                <td>{w.topic}</td>
                <td>{w.core_question_or_activity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-3 grid grid-cols-2 gap-3 break-inside-avoid">
        <Box title="활용 AI 도구">
          <BulletList items={pd.ai_tools_used} />
        </Box>
        <Box title="학생 산출물">
          <BulletList items={pd.student_artifacts} />
        </Box>
      </section>

      {/* 평가 */}
      <section className="mt-3 grid grid-cols-2 gap-3 break-inside-avoid">
        <Box title="학기 성적 구성">
          <WeightBars weights={as.semester_weights} />
          <p className="mt-1.5 text-[8.5pt] text-gnu-grey/70">
            루브릭 내 AI·검증·윤리 비중 {as.rubric_aix_ratio ?? "-"}% · 학기 환산 AI 평가 비중{" "}
            {as.semester_aix_estimated_ratio ?? "-"}%
          </p>
        </Box>
        <Box title="AI 윤리·보안 수칙">
          <BulletList items={as.ethics_security_rules} />
          <p className="mt-1.5 text-[8.5pt] text-gnu-grey/70">
            <b>피드백 분담</b> {as.ai_feedback_policy}
          </p>
        </Box>
      </section>

      {/* 배지 + 로드맵 */}
      <section className={`mt-3 grid gap-3 break-inside-avoid ${FEATURES.digitalBadge ? "grid-cols-2" : "grid-cols-1"}`}>
        {FEATURES.digitalBadge && (
        <div className="rounded-lg border-2 border-gnu-gold bg-gnu-gold/10 p-2.5">
          <p className="text-[8pt] font-semibold text-gnu-gold">DIGITAL BADGE</p>
          <p className="text-[11pt] font-bold text-gnu-grey">{ap.badge.name_ko}</p>
          {ap.badge.name_en && <p className="text-[8pt] text-gnu-grey/70">{ap.badge.name_en}</p>}
          <p className="mt-1">{ap.badge.description}</p>
          <BulletList items={ap.badge.criteria} className="mt-1" />
        </div>
        )}
        <Box title="교육과정 이수 체계">
          <Roadmap label="선수" items={rm.prereq_courses} />
          <Roadmap label="병행" items={rm.parallel_courses} />
          <div className="my-1 rounded bg-gnu-blue px-2 py-1 text-center text-[9pt] font-bold text-white">
            {ci.course_name_ko}
          </div>
          <Roadmap label="후수" items={rm.advanced_courses} />
        </Box>
      </section>

      <footer className="mt-3 flex justify-between border-t border-gnu-silver pt-1 text-[7.5pt] text-gnu-grey/70">
        <span>경상국립대학교 GNU-AXIS AI-X 교과목 가이드북</span>
        <span>키워드: {ap.keywords.map((k) => `#${k}`).join(" ")}</span>
      </footer>
    </article>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gnu-silver bg-gnu-bg p-2.5">
      <h3 className="sheet-h3 mb-1">{title}</h3>
      {children}
    </div>
  );
}

function BulletList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`list-disc space-y-0.5 pl-4 ${className}`}>
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}

function Roadmap({ label, items }: { label: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <p className="text-[8.5pt]">
      <span className="mr-1 inline-block w-8 font-semibold text-gnu-grey/70">{label}</span>
      {items.join(", ")}
    </p>
  );
}

export function WeightBars({ weights }: { weights: Array<{ item: string; weight: number }> }) {
  const max = Math.max(...weights.map((w) => w.weight), 1);
  return (
    <ul className="space-y-1">
      {weights.map((w) => (
        <li key={w.item} className="flex items-center gap-2">
          <span className="w-28 shrink-0 truncate">{w.item}</span>
          <span className="h-2.5 rounded-sm bg-gnu-blue" style={{ width: `${(w.weight / max) * 50}%` }} />
          <span className="text-[8.5pt] font-semibold">{w.weight}%</span>
        </li>
      ))}
    </ul>
  );
}
