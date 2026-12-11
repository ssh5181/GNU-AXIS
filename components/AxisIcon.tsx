import type { AxisKey } from "@/lib/axis";

/** AXIS 단계별 장식 아이콘 (선 아이콘, currentColor). 스크린리더에서는 숨김. */
export function AxisIcon({ step, className = "" }: { step: AxisKey; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PATHS[step]}
    </svg>
  );
}

const PATHS: Record<AxisKey, React.ReactNode> = {
  // 지구본: 국제 기준
  unesco: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18" />
      <path d="M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  // 퍼즐 조각: 전공 지식과 AI 교육의 모듈화
  a: (
    <path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4z" />
  ),
  // 겹친 레이어: 교과목 안에 융합된 AI 모듈
  x: (
    <>
      <path d="m12 3 9 5-9 5-9-5z" />
      <path d="m3 13 9 5 9-5" />
      <path d="m3 17.5 9 5 9-5" opacity="0.6" />
    </>
  ),
  // 차트 + 말풍선: 스마트 피드백과 평가
  i: (
    <>
      <path d="M4 4h16v11H9l-5 4z" />
      <path d="M8 12V9" />
      <path d="M12 12V7" />
      <path d="M16 12v-2" />
    </>
  ),
  // 리본 배지: 역량 인증과 진로
  s: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="m9.5 9 1.8 1.8L15 7.2" />
      <path d="M8.5 14 7 22l5-2.5 5 2.5-1.5-8" />
    </>
  ),
};
