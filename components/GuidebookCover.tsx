/* eslint-disable @next/next/no-img-element -- 공식 로고 원본 SVG는 그대로 쓴다 */
import { SITE } from "@/lib/site";
import { AXIS_STEPS } from "@/lib/axis";
import { JINU } from "@/lib/jinu";
import { GNULogo } from "./GNULogo";
import AiNetwork from "./AiNetwork";
import Jinu from "./Jinu";

/**
 * 인쇄 가이드북 표지 (시안 A: GNU 블루 그라데이션 + AI 노드 네트워크 + 지누 조합형).
 * 표지는 색 면이라 엠블럼·사업 로고 모두 흰색 버전을 쓴다. 인쇄 DOM은 화면에서 숨겨져 있어 이미지는 eager로 미리 받는다.
 */
export default function GuidebookCover({ total, colleges }: { total: number; colleges: number }) {
  return (
    <section className="cover guidebook-cover relative break-after-page overflow-hidden p-[16mm] text-white">
      <AiNetwork
        width={182}
        height={266}
        nodes={40}
        seed={7}
        area={[0.42, 0, 1, 0.5]}
        className="absolute inset-0 h-full w-full"
      />

      <div className="relative flex items-center justify-between">
        <GNULogo variant="emblem-c" tone="white" className="h-[15mm] w-[15mm]" />
        <img src="/assets/nudp-signature-white-ko.svg" alt="국립대학육성사업" className="h-[8mm] w-auto" />
      </div>

      <div className="relative mt-[28mm]">
        <p className="text-[11pt] font-semibold tracking-[0.3em] text-[#bfeaff]">
          {SITE.university} · {SITE.name}
        </p>
        <h1 className="mt-[4mm] text-[44pt] font-extrabold leading-[1.08] tracking-tight">
          <span className="text-[#9ff0ff]">AI-X</span> 교과목
          <br />
          가이드북
        </h1>
        <p className="mt-[6mm] text-[13pt] text-[#dff4ff]">전공과 AI를 잇는 교과목 안내서</p>
        <ul className="mt-[7mm] flex flex-wrap gap-[2mm] text-[9pt] font-bold">
          {AXIS_STEPS.map((s) => (
            <li key={s.key} className="rounded-full border border-white/50 bg-white/10 px-[3.5mm] py-[1.3mm]">
              {s.key.toUpperCase()} · {s.en.split(" ")[0]}
            </li>
          ))}
        </ul>
      </div>

      <p className="cover-bubble absolute bottom-[84mm] left-[16mm] rounded-[4mm] bg-white px-[4mm] py-[2.5mm] text-[10pt] font-bold text-gnu-grey">
        어떤 AI 수업 들을지 같이 찾아봐요!
      </p>
      <Jinu pose={JINU.duo} eager className="absolute bottom-[36mm] right-[6mm] w-[84mm]" />

      <dl className="absolute inset-x-[16mm] bottom-[14mm] grid grid-cols-3 gap-[4mm] border-t border-white/40 pt-[5mm] text-[9.5pt]">
        <div>
          <dt className="text-white/75">발행 학기</dt>
          <dd className="mt-[1mm] text-[14pt] font-extrabold">{SITE.edition}</dd>
        </div>
        <div>
          <dt className="text-white/75">수록 교과목</dt>
          <dd className="mt-[1mm] text-[14pt] font-extrabold">{total}개</dd>
        </div>
        <div>
          <dt className="text-white/75">참여 단과대학</dt>
          <dd className="mt-[1mm] text-[14pt] font-extrabold">{colleges}개</dd>
        </div>
      </dl>
    </section>
  );
}

/** 인쇄 가이드북 마지막 쪽: 감사 인사 지누 + 발행 정보 + 두 로고 */
export function GuidebookBackCover() {
  return (
    <section className="back-cover flex break-before-page flex-col items-center justify-center text-center text-gnu-grey">
      <Jinu pose={JINU.thanks} eager className="w-[62mm]" />
      <p className="mt-[8mm] text-[16pt] font-extrabold text-gnu-blue">전공 속 AI, 지누와 함께 찾아봐요</p>
      <p className="mt-[3mm] text-[10pt]">
        {SITE.university} {SITE.name} · {SITE.title} · {SITE.edition}
      </p>
      <div className="mt-[14mm] flex items-center gap-[10mm]">
        <GNULogo variant="signature" tone="color" className="h-[20mm] w-auto" />
        <img src="/assets/nudp-signature.svg" alt="국립대학육성사업" className="h-[10mm] w-auto" />
      </div>
    </section>
  );
}
