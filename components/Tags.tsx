import type { AixType, LevelType, OperationStatus } from "@/types/course";
import { AIX_TYPE_STYLE, STATUS_STYLE, statusShort } from "@/lib/courseUtils";

export function AixTypeTag({
  type,
  primary = false,
  className = "",
}: {
  type: AixType;
  primary?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${AIX_TYPE_STYLE[type]} ${className}`}
    >
      {primary && <span className="mr-1 text-[10px]">주</span>}
      {type}
    </span>
  );
}

export function StatusTag({ status }: { status: OperationStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}
      title={status}
    >
      {statusShort(status)}
    </span>
  );
}

export function DeptTag({ college, department }: { college: string; department: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-ui-bg px-2 py-0.5 text-xs font-medium text-ui-ink">
      {college}
      <span className="text-ui-ink-muted">·</span>
      {department}
    </span>
  );
}

export function KeywordTag({ keyword }: { keyword: string }) {
  return <span className="text-xs text-ui-ink-muted">#{keyword}</span>;
}

/** L1~L3 3칸 막대 */
export function LevelMeter({ label, level }: { label: string; level: LevelType }) {
  const n = level === "미기재" ? 0 : Number(level.slice(1));
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-16 shrink-0 text-ui-ink-muted">{label}</span>
      <div className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-2.5 w-8 rounded-sm ${i <= n ? "bg-gnu-blue" : "bg-ui-line"}`}
          />
        ))}
      </div>
      <span className="w-12 text-xs font-semibold text-ui-ink">{level}</span>
    </div>
  );
}
