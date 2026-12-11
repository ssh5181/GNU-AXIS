import type { PublicCourse } from "@/types/course";
import { AXIS_STEPS, courseAxisSummary } from "@/lib/axis";
import { AxisIcon } from "./AxisIcon";

/** 교과목 상세: 이 교과목 데이터를 A·X·I·S 단계로 묶어 보여주고, 누르면 해당 섹션으로 이동 */
export default function CourseAxis({ course }: { course: PublicCourse }) {
  const summary = courseAxisSummary(course);

  return (
    <section aria-labelledby="course-axis-h" className="rounded-2xl border border-ui-line bg-ui-surface p-6">
      <h2 id="course-axis-h" className="border-l-4 border-gnu-blue pl-2 text-lg font-bold text-ui-ink">
        이 교과목의 AXIS
        <span className="ml-2 text-sm font-normal text-ui-ink-muted">단계를 누르면 해당 내용으로 이동합니다</span>
      </h2>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {AXIS_STEPS.map((s) => {
          const key = s.key as keyof typeof summary;
          const v = summary[key];
          return (
            <li key={s.key}>
              <a
                href={`#${v.anchor}`}
                className="group flex h-full gap-3 rounded-xl border border-ui-line p-3 outline-none transition hover:border-gnu-blue hover:bg-ui-hover focus-visible:ring-2 focus-visible:ring-gnu-blue motion-safe:hover:-translate-y-0.5"
              >
                <span
                  className={`axis-tone-${s.key} relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg text-xl font-black`}
                  aria-hidden="true"
                >
                  {s.mark}
                </span>
                <span className="min-w-0">
                  <span className={`axis-text-${s.key} flex items-center gap-1 text-xs font-bold`}>
                    <AxisIcon step={s.key} className="h-3.5 w-3.5" />
                    <span className="sr-only">{s.mark} · </span>
                    {s.en}
                  </span>
                  <span className="mt-0.5 block font-semibold text-ui-ink">{v.text}</span>
                  {v.sub && <span className="mt-0.5 line-clamp-2 block text-xs text-ui-ink-muted">{v.sub}</span>}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
