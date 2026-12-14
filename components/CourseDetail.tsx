import Link from "next/link";
import type { PublicCourse } from "@/types/course";
import { hoursLabel, semesterLabel, workflowSteps } from "@/lib/courseUtils";
import { AixTypeTag, DeptTag, LevelMeter, StatusTag } from "./Tags";
import PrintButton from "./PrintButton";
import { WeightBars } from "./CourseSheet";
import { GNULogo } from "./GNULogo";
import CourseAxis from "./CourseAxis";
import { FEATURES } from "@/lib/site";

export default function CourseDetail({ course }: { course: PublicCourse }) {
  const ci = course.course_info;
  const ap = course.aix_profile;
  const pd = course.pedagogy;
  const as = course.assessment;
  const rm = course.curriculum_roadmap;

  return (
    <div className="print:hidden">
      <header className="bg-gnu-blue text-white">
        <div className="mx-auto max-w-5xl px-5 pb-8 pt-6">
          <nav className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-white/85 hover:text-white">
              <GNULogo variant="emblem-c" tone="white" className="h-9 w-9" />← 교과목 목록
            </Link>
            <PrintButton label="이 교과목 A4 인쇄" />
          </nav>
          <div className="mt-6 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-medium">
              {ci.college} · {ci.department}
            </span>
            <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-gnu-blue">{ci.operation_status}</span>
            {ap.aix_types.map((t, i) => (
              <AixTypeTag key={t} type={t} primary={i === 0 && ap.aix_types.length > 1} className="ring-1 ring-white/70" />
            ))}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold">{ci.course_name_ko}</h1>
          {ci.course_name_en && <p className="mt-1 text-white/85">{ci.course_name_en}</p>}
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
            {ap.keywords.map((k) => (
              <span key={k} className="text-sm text-white/80">#{k}</span>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-5 py-8">
        {/* 상단 요약 */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="학사 정보" className="lg:col-span-2">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <Info label="개발 구분" value={ci.dev_type} />
              <Info label="이수 구분" value={ci.course_category} />
              <Info label="학수번호" value={ci.course_code ?? "미정 (개설 예정)"} />
              <Info label="학점/시수" value={hoursLabel(course)} />
              <Info label="대상 학년·학기" value={ci.target_grade_sem} />
              <Info label="정규 개설" value={semesterLabel(ci.scheduled_sem)} />
              <Info label="시범 운영" value={ci.operated_sem ? semesterLabel(ci.operated_sem) : "해당 없음"} />
              <Info label="담당교원" value={ci.professor_name} />
              <Info label="수업 방식" value={ci.teaching_methods.join(", ")} />
              {ci.professor_email && <Info label="문의" value={ci.professor_email} />}
            </dl>
          </Card>
          <Card title="학생 목표 역량 수준">
            <p className="mb-3 text-lg font-bold text-gnu-blue">{ap.student_target_level.overall_level}</p>
            <div className="space-y-2">
              <LevelMeter label="AI활용도" level={ap.student_target_level.ai_usage} />
              <LevelMeter label="활동유형" level={ap.student_target_level.activity_type} />
              <LevelMeter label="AI윤리" level={ap.student_target_level.ai_ethics} />
            </div>
          </Card>
        </div>

        {/* 이 교과목의 AXIS: 각 단계 → 아래 해당 섹션으로 이동 */}
        <CourseAxis course={course} />

        <Card title="AI-X 유형 진단 근거">
          <p className="leading-relaxed text-ui-ink">{ap.aix_type_rationale}</p>
        </Card>

        {/* 전공-AI 연계 설계 */}
        <Card id="axis-a" title="전공-AI 연계 설계">
          <Step n="문제 정의">{pd.problem_definition}</Step>
          <div className="my-5 rounded-xl bg-ui-hover p-4">
            <p className="text-xs font-semibold text-gnu-blue">연계 모델</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {pd.linkage_models.map((m) => (
                <span key={m} className="rounded-full bg-gnu-blue px-3 py-1 text-sm font-semibold text-white">
                  {m}
                </span>
              ))}
            </div>
            <ol className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-stretch">
              {workflowSteps(pd.linkage_workflow).map((s, i, arr) => (
                <li key={s} className="flex items-center gap-2 sm:flex-1">
                  <div className="flex-1 rounded-lg border border-ui-line bg-ui-surface px-3 py-2 text-center">
                    <p className="text-[10px] font-bold text-gnu-blue">STEP {i + 1}</p>
                    <p className="text-sm font-semibold text-ui-ink">{s}</p>
                  </div>
                  {i < arr.length - 1 && <span className="hidden text-gnu-blue/70 sm:inline">→</span>}
                </li>
              ))}
            </ol>
          </div>
          <Step n="통합 학습성과">{pd.integrated_outcome}</Step>
        </Card>

        {/* 주차별 모듈 & 도구 */}
        <Card id="axis-x" title="주차별 수업 모듈" subtitle={pd.module_summary}>
          <div className="divide-y divide-ui-line rounded-lg border border-ui-line">
            {pd.weekly_topics.map((w) => (
              <details key={w.week} className="group px-4 py-3">
                <summary className="flex cursor-pointer list-none items-center gap-3">
                  <span className="w-16 shrink-0 text-sm font-bold text-gnu-blue">{w.week}</span>
                  <span className="flex-1 text-sm font-medium">{w.topic}</span>
                  <span className="text-ui-ink-muted transition group-open:rotate-180">⌄</span>
                </summary>
                <p className="mt-2 pl-[76px] text-sm text-ui-ink-muted">{w.core_question_or_activity}</p>
              </details>
            ))}
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card title="활용 AI 도구">
            <Chips items={pd.ai_tools_used} />
          </Card>
          <Card title="학생 산출물">
            <Chips items={pd.student_artifacts} />
          </Card>
        </div>

        {/* 평가 & 윤리 */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card id="axis-i" title="평가 구성">
            <div className="text-sm">
              <WeightBars weights={as.semester_weights} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Ratio label="루브릭 내 AI·검증·윤리" value={as.rubric_aix_ratio} />
              <Ratio label="학기 환산 AI 평가" value={as.semester_aix_estimated_ratio} />
            </div>
            <p className="mt-4 text-sm text-ui-ink-muted">
              <b className="text-ui-ink">피드백 분담</b> {as.ai_feedback_policy}
            </p>
          </Card>
          <Card title="AI 윤리·보안 수칙">
            <ul className="space-y-2 text-sm">
              {as.ethics_security_rules.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="mt-0.5 text-gnu-blue">●</span>
                  {r}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* 배지 & 로드맵 */}
        <div className={`grid gap-6 ${FEATURES.digitalBadge ? "md:grid-cols-2" : ""}`}>
          {FEATURES.digitalBadge && (
          <div id="axis-s" className="scroll-mt-6 rounded-2xl border-2 border-gnu-gold bg-gnu-gold/10 p-6">
            <p className="text-xs font-bold tracking-widest text-gnu-gold">DIGITAL BADGE</p>
            <p className="mt-1 text-xl font-extrabold">{ap.badge.name_ko}</p>
            {ap.badge.name_en && <p className="text-sm text-ui-ink-muted">{ap.badge.name_en}</p>}
            <p className="mt-3 text-sm text-ui-ink">{ap.badge.description}</p>
            <p className="mt-4 text-xs font-semibold text-ui-ink-muted">취득 조건</p>
            <ul className="mt-1 space-y-1 text-sm">
              {ap.badge.criteria.map((c) => (
                <li key={c} className="flex gap-2">
                  <span className="text-gnu-gold">✓</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
          )}
          <div id={FEATURES.digitalBadge ? undefined : "axis-s"} className="scroll-mt-6">
          <Card title="교육과정 이수 체계">
            <div className="flex flex-col items-stretch gap-2 text-sm">
              <RoadmapRow label="선수" items={rm.prereq_courses} />
              <Arrow />
              <div className="rounded-lg bg-gnu-blue px-3 py-2 text-center font-bold text-white">
                {ci.course_name_ko}
                {rm.parallel_courses.length > 0 && (
                  <p className="mt-1 text-xs font-normal text-white/85">병행: {rm.parallel_courses.join(", ")}</p>
                )}
              </div>
              <Arrow />
              <RoadmapRow label="후수" items={rm.advanced_courses} />
            </div>
          </Card>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-ui-line pt-4 text-xs text-ui-ink-muted">
          <span>보고서 ID {course.report_id}</span>
          <div className="flex gap-2">
            <DeptTag college={ci.college} department={ci.department} />
            <StatusTag status={ci.operation_status} />
          </div>
        </div>
      </main>
    </div>
  );
}

function Card({
  id,
  title,
  subtitle,
  className = "",
  children,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-6 rounded-2xl border border-ui-line bg-ui-surface p-6 ${className}`}>
      <h2 className="border-l-4 border-gnu-blue pl-2 text-lg font-bold text-ui-ink">
        {title}
        {subtitle && <span className="ml-2 text-sm font-normal text-ui-ink-muted">{subtitle}</span>}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-24 shrink-0 text-ui-ink-muted">{label}</dt>
      <dd className="font-medium text-ui-ink">{value}</dd>
    </div>
  );
}

function Step({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gnu-blue">{n}</p>
      <p className="mt-1 leading-relaxed text-ui-ink">{children}</p>
    </div>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((i) => (
        <span key={i} className="rounded-lg bg-ui-bg px-3 py-1.5 text-sm text-ui-ink">
          {i}
        </span>
      ))}
    </div>
  );
}

function Ratio({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-lg bg-ui-hover p-3 text-center">
      <p className="text-2xl font-extrabold text-gnu-blue">{value != null ? `${value}%` : "-"}</p>
      <p className="text-xs text-ui-ink-muted">{label}</p>
    </div>
  );
}

function RoadmapRow({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-ui-line bg-ui-bg px-3 py-2">
      <span className="mr-2 text-xs font-bold text-ui-ink-muted">{label}</span>
      {items.length ? items.join(", ") : "없음"}
    </div>
  );
}

function Arrow() {
  return <span className="text-center text-gnu-blue/70">↓</span>;
}
