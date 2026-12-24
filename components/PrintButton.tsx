"use client";

/** 인쇄 버튼. 모바일(sm 미만)에서는 상단 바를 가리지 않도록 프린터 아이콘만 보이고, 이름은 aria-label로 남긴다. */
export default function PrintButton({ label, className = "" }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      aria-label={label}
      title={label}
      className={`print:hidden inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white p-2 text-sm font-bold text-gnu-blue hover:bg-gnu-blue-tint sm:px-3 ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
      </svg>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
