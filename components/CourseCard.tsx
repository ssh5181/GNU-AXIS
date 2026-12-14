import Link from "next/link";
import type { PublicCourse } from "@/types/course";
import type { ReasonTag } from "@/lib/reasons";
import { hoursLabel } from "@/lib/courseUtils";
import { FEATURES } from "@/lib/site";
import { AixTypeTag, DeptTag, KeywordTag, StatusTag } from "./Tags";

export default function CourseCard({ course, reasons }: { course: PublicCourse; reasons?: ReasonTag[] }) {
  const ci = course.course_info;
  const ap = course.aix_profile;
  return (
    <Link
      href={`/courses/${course.id}`}
      data-tilt
      className="group flex flex-col rounded-2xl border border-ui-line bg-ui-surface p-5 transition hover:-translate-y-0.5 hover:border-gnu-blue hover:shadow-md"
    >
      {reasons && reasons.length > 0 && (
        <div className="-mx-1 mb-3 flex flex-wrap items-center gap-1.5 rounded-xl bg-gnu-blue/10 px-2.5 py-2">
          <span className="text-[11px] font-bold text-gnu-blue">추천 이유</span>
          {reasons.map((r) => (
            <span
              key={r.label}
              className="rounded-full bg-ui-surface px-2 py-0.5 text-[11px] font-medium text-ui-ink ring-1 ring-gnu-blue/30"
            >
              {r.label}
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <DeptTag college={ci.college} department={ci.department} />
        <StatusTag status={ci.operation_status} />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {ap.aix_types.map((t, i) => (
          <AixTypeTag key={t} type={t} primary={i === 0 && ap.aix_types.length > 1} />
        ))}
      </div>
      <h3 className="mt-3 text-lg font-bold leading-snug text-ui-ink group-hover:text-gnu-blue">
        {ci.course_name_ko}
      </h3>
      {ci.course_name_en && <p className="mt-0.5 text-xs text-ui-ink-muted">{ci.course_name_en}</p>}

      <dl className="mt-4 space-y-1.5 text-sm">
        <Row label="학점/시수" value={hoursLabel(course)} />
        <Row label="담당교원" value={ci.professor_name} />
        <Row label="연계 모델" value={course.pedagogy.linkage_models.join(", ")} />
        {FEATURES.digitalBadge && <Row label="디지털 배지" value={ap.badge.name_ko} />}
      </dl>

      <div className="mt-auto flex flex-wrap gap-x-2 gap-y-1 pt-4">
        {ap.keywords.slice(0, 4).map((k) => (
          <KeywordTag key={k} keyword={k} />
        ))}
      </div>
    </Link>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-20 shrink-0 text-ui-ink-muted">{label}</dt>
      <dd className="font-medium text-ui-ink">{value}</dd>
    </div>
  );
}
