"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { AXIS_FLOW, AXIS_FOUNDATION, AXIS_INTRO, AXIS_STEPS, type AxisKey, type AxisStep } from "@/lib/axis";
import { AxisIcon } from "./AxisIcon";

type Stats = Record<AxisKey, { value: string; label: string }>;

/**
 * 메인 화면 "AXIS 교육체계" 인터랙티브 섹션.
 * UNESCO → A · X · I · S 흐름 카드를 누르면(또는 ←/→ 키) 아래 패널에 단계 설명과 수록 교과목 수치가 바뀐다.
 */
export default function AxisExplainer({ stats }: { stats: Stats }) {
  const [active, setActive] = useState<AxisKey>("unesco");
  const [open, setOpen] = useState(true);
  const uid = useId();
  const bodyId = `${uid}-body`;
  const panelId = `${uid}-panel`;
  const tabId = (k: AxisKey) => `${uid}-tab-${k}`;

  const step = AXIS_FLOW.find((s) => s.key === active)!;
  const stat = stats[active];

  const select = (k: AxisKey) => {
    setActive(k);
    document.getElementById(tabId(k))?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = AXIS_FLOW.findIndex((s) => s.key === active);
    const last = AXIS_FLOW.length - 1;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % AXIS_FLOW.length
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + AXIS_FLOW.length) % AXIS_FLOW.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (next == null) return;
    e.preventDefault();
    select(AXIS_FLOW[next].key);
  };

  const tabProps = (s: AxisStep) => ({
    id: tabId(s.key),
    role: "tab" as const,
    "aria-selected": active === s.key,
    "aria-controls": panelId,
    tabIndex: active === s.key ? 0 : -1,
    onClick: () => setActive(s.key),
    onKeyDown,
  });

  return (
    <section aria-labelledby={`${uid}-h`} className="rounded-2xl border border-ui-line bg-ui-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-gnu-blue">GNU EDUCATION MODEL</p>
          <h2 id={`${uid}-h`} className="mt-1 text-xl font-extrabold text-ui-ink sm:text-2xl">
            {AXIS_INTRO.heading}
          </h2>
          <p className="mt-1 text-sm text-ui-ink-muted">{AXIS_INTRO.lead}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-gnu-blue ring-1 ring-ui-line hover:bg-ui-hover"
        >
          {open ? "접기" : "펼치기"}
        </button>
      </div>

      <div id={bodyId} hidden={!open}>
        {/* 흐름 카드 */}
        <div
          role="tablist"
          aria-label="AXIS 교육체계 단계"
          className="mt-5 flex flex-col items-stretch gap-2 lg:flex-row lg:items-stretch lg:gap-3"
        >
          <FlowCard step={AXIS_FOUNDATION} active={active} className="lg:w-[22%]" {...tabProps(AXIS_FOUNDATION)} />
          <FlowArrow />
          <div className="flex-1">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {AXIS_STEPS.map((s) => (
                <FlowCard key={s.key} step={s} active={active} {...tabProps(s)} />
              ))}
            </div>
            {/* AXIS 묶음 표시 */}
            <div className="mt-2 hidden items-center gap-2 text-[11px] font-semibold tracking-widest text-ui-ink-muted sm:flex">
              <span className="h-px flex-1 bg-ui-line" />
              A · X · I · S 4단계
              <span className="h-px flex-1 bg-ui-line" />
            </div>
          </div>
        </div>

        {/* 상세 패널 */}
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(active)}
          aria-live="polite"
          tabIndex={0}
          className="mt-4 grid gap-4 rounded-xl bg-ui-hover p-5 outline-none focus-visible:ring-2 focus-visible:ring-gnu-blue md:grid-cols-[1.4fr_1fr_1.2fr]"
        >
          <div key={active} className="flex gap-4 motion-safe:animate-[axis-in_220ms_ease-out]">
            <span
              className={`axis-tone-${active} flex h-14 shrink-0 items-center justify-center rounded-xl px-3 text-2xl font-black ${active === "unesco" ? "text-sm" : "w-14"}`}
              aria-hidden="true"
            >
              {step.mark}
            </span>
            <div>
              <p className={`axis-text-${active} text-sm font-bold`}>{step.en}</p>
              <p className="mt-0.5 font-bold text-ui-ink">{step.title}</p>
              {step.desc && <p className="mt-0.5 text-sm text-ui-ink-muted">{step.desc}</p>}
            </div>
          </div>
          <div className="rounded-lg bg-ui-surface px-4 py-3">
            <p className="text-xs text-ui-ink-muted">현재 가이드 수록 교과목 기준</p>
            <p className={`axis-text-${active} mt-1 text-2xl font-extrabold`}>{stat.value}</p>
            <p className="text-sm text-ui-ink">{stat.label}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-ui-ink-muted">교과목 상세에서 확인하는 항목</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {step.guideFields.map((f) => (
                <li key={f} className="rounded-md bg-ui-surface px-2 py-1 text-xs text-ui-ink ring-1 ring-ui-line">
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function FlowCard({
  step,
  active,
  className = "",
  ...rest
}: {
  step: AxisStep;
  active: AxisKey;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const on = active === step.key;
  const isBase = step.key === "unesco";
  return (
    <button
      type="button"
      data-tilt
      {...rest}
      className={`axis-tone-${step.key} group relative flex min-h-28 flex-col overflow-hidden rounded-xl p-4 text-left outline-none transition duration-200 motion-safe:hover:-translate-y-1 hover:shadow-lg focus-visible:ring-4 focus-visible:ring-gnu-gold ${
        on ? "shadow-lg ring-4 ring-gnu-blue/40 motion-safe:-translate-y-1" : "opacity-85 hover:opacity-100"
      } ${className}`}
    >
      <AxisIcon
        step={step.key}
        className="pointer-events-none absolute -bottom-3 -right-3 h-20 w-20 opacity-20 transition duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:opacity-30"
      />
      <span className={`font-black leading-none ${isBase ? "text-2xl" : "text-4xl"}`}>{step.mark}</span>
      <span className="mt-2 text-sm font-semibold leading-tight">{step.en}</span>
      <span className="mt-1 text-xs leading-snug opacity-90">{step.title}</span>
      {/* 선택 표시 (패널을 가리키는 꼭지) */}
      {on && <span aria-hidden="true" className="absolute bottom-1.5 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-current opacity-80" />}
    </button>
  );
}

function FlowArrow() {
  return (
    <span aria-hidden="true" className="flex items-center justify-center text-xl font-bold text-gnu-blue">
      <span className="lg:hidden">↓</span>
      <span className="hidden lg:inline">→</span>
    </span>
  );
}
