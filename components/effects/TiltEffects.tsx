"use client";

import { useEffect } from "react";

/** 최대 기울기(도). 은은하게 유지한다. */
const MAX_DEG = 5;
/** 마우스 + 정밀 포인터 + 모션 허용일 때만 켠다 (터치·키보드·모션 줄이기 사용자는 꺼짐). */
const ENABLED_QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * `data-tilt` 속성이 붙은 카드가 커서 쪽으로 살짝 기울어지게 한다.
 *
 * 성능 설계
 * - 카드마다 리스너를 달지 않고 문서에 pointermove 리스너 1개만 둔다 (이벤트 위임).
 * - 이벤트에서는 좌표만 기록하고, 실제 계산·쓰기는 requestAnimationFrame 1회로 모은다.
 * - 기울어진 카드 1장에만 CSS 변수 2개를 쓴다 → transform만 바뀌므로 레이아웃 재계산 없음(GPU 합성).
 * - 카드 크기(getBoundingClientRect)는 카드에 들어올 때·스크롤 뒤에만 다시 잰다.
 * - 실제 transform 규칙은 globals.css에 있으며 화면(screen)에서만 적용된다 → 인쇄에는 영향 없음.
 */
export default function TiltEffects() {
  useEffect(() => {
    const mq = window.matchMedia(ENABLED_QUERY);
    let el: HTMLElement | null = null;
    let rect: DOMRect | null = null;
    let px = 0;
    let py = 0;
    let raf = 0;

    const release = () => {
      if (!el) return;
      el.style.removeProperty("--tilt-rx");
      el.style.removeProperty("--tilt-ry");
      el.removeAttribute("data-tilt-on");
      el = null;
      rect = null;
    };

    const apply = () => {
      raf = 0;
      if (!el) return;
      rect ??= el.getBoundingClientRect();
      const x = Math.min(Math.max((px - rect.left) / rect.width, 0), 1) - 0.5;
      const y = Math.min(Math.max((py - rect.top) / rect.height, 0), 1) - 0.5;
      el.style.setProperty("--tilt-rx", `${(-y * 2 * MAX_DEG).toFixed(2)}deg`);
      el.style.setProperty("--tilt-ry", `${(x * 2 * MAX_DEG).toFixed(2)}deg`);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (target !== el) {
        release();
        if (!target) return;
        el = target;
        el.setAttribute("data-tilt-on", "");
      }
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const onScroll = () => {
      rect = null;
    };

    const attach = () => {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", release);
      window.addEventListener("scroll", onScroll, { passive: true, capture: true });
      window.addEventListener("blur", release);
    };
    const detach = () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", release);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("blur", release);
      cancelAnimationFrame(raf);
      raf = 0;
      release();
    };

    const sync = () => (mq.matches ? attach() : detach());
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      detach();
    };
  }, []);

  return null;
}
