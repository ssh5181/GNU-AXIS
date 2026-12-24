"use client";

/** 인쇄 버튼. 모든 화면에서 프린터 아이콘만 보이고, 이름은 aria-label과 마우스를 올렸을 때의 툴팁(title)으로 남긴다. */
export default function PrintButton({ label, className = "" }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      aria-label={label}
      title={label}
      className={`print:hidden inline-flex shrink-0 items-center rounded-lg bg-white p-2 text-gnu-blue hover:bg-gnu-blue-tint ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
      </svg>
    </button>
  );
}
