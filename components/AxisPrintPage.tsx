import { AXIS_FLOW, AXIS_FOUNDATION, AXIS_INTRO, AXIS_STEPS, type AxisStep } from "@/lib/axis";
import { AxisIcon } from "./AxisIcon";
import { FEATURES } from "@/lib/site";

/** 인쇄 가이드북 2페이지: AXIS 교육체계 소개 (표지 다음, 목차 앞). 항상 라이트 고정색. */
export default function AxisPrintPage() {
  return (
    <section className="axis-page break-after-page text-[10pt] leading-snug text-gnu-grey">
      <p className="text-[8.5pt] font-bold tracking-[0.25em] text-gnu-blue">GNU EDUCATION MODEL</p>
      <h2 className="mt-1 border-b-2 border-gnu-blue pb-2 text-[20pt] font-extrabold text-gnu-blue">{AXIS_INTRO.heading}</h2>
      <p className="mt-3 text-[10.5pt]">{AXIS_INTRO.lead}</p>

      {/* 흐름도: UNESCO → A · X · I · S */}
      <div className="axis-flow mt-7">
        <div className="flex items-stretch gap-[2.5mm]">
          <FlowBox step={AXIS_FOUNDATION} className="w-[36mm] shrink-0" />
          <span className="flex items-center text-[16pt] font-bold text-gnu-blue">→</span>
          <div className="grid flex-1 grid-cols-4 gap-[2mm]">
            {AXIS_STEPS.map((s) => (
              <FlowBox key={s.key} step={s} />
            ))}
          </div>
        </div>
        <div className="mt-[2mm] flex items-center gap-2 pl-[44mm] text-[7.5pt] font-semibold tracking-widest text-gnu-grey/70">
          <span className="h-px flex-1 bg-gnu-silver" />
          A · X · I · S 4단계
          <span className="h-px flex-1 bg-gnu-silver" />
        </div>
      </div>

      {/* 단계별 설명 */}
      <table className="sheet-table mt-8 text-[9.5pt]">
        <thead>
          <tr>
            <th className="w-[30mm]">단계</th>
            <th>핵심 내용</th>
            <th className="w-[62mm]">이 가이드북에서 확인하는 항목</th>
          </tr>
        </thead>
        <tbody>
          {AXIS_FLOW.map((s) => (
            <tr key={s.key}>
              <td className="py-[2.5mm]">
                <span className={`axis-text-${s.key} block text-[11pt] font-black`}>{s.mark}</span>
                <span className="text-[8pt]">{s.en}</span>
              </td>
              <td>
                <p className="font-semibold">{s.title}</p>
                {s.desc && <p className="mt-0.5 text-gnu-grey/80">{s.desc}</p>}
              </td>
              <td>
                <ul className="list-disc pl-4">
                  {s.guideFields.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-5 rounded-[2mm] bg-gnu-blue-tint px-[4mm] py-[3mm] text-[9pt]">
        이어지는 교과목별 상세 시트는 위 단계 순서에 따라 전공-AI 연계 설계(A), AI 융합 수업 모듈(X), AI 활용 평가·피드백(I),
        {FEATURES.digitalBadge ? "디지털 배지와 이수 체계(S)" : "교육과정 이수 체계(S)"}를 담고 있습니다.
      </p>
    </section>
  );
}

function FlowBox({ step, className = "" }: { step: AxisStep; className?: string }) {
  return (
    <div className={`axis-tone-${step.key} relative flex h-[72mm] flex-col overflow-hidden rounded-[3mm] p-[3.5mm] ${className}`}>
      <span className={`font-black leading-none ${step.key === "unesco" ? "text-[15pt]" : "text-[32pt]"}`}>{step.mark}</span>
      <span className="mt-[2.5mm] text-[9pt] font-bold leading-tight">{step.en}</span>
      <span className="mt-[1.5mm] text-[8pt] leading-snug opacity-90">{step.title}</span>
      <AxisIcon step={step.key} className="absolute -bottom-[3mm] -right-[3mm] h-[22mm] w-[22mm] opacity-25" />
    </div>
  );
}
