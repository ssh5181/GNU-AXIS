"use client";

import { useEffect, useRef } from "react";

/** 화면 넓이 대비 입자 밀도와 상한. 가장 넓은 화면에서도 MAX_PARTICLES를 넘지 않는다. */
const AREA_PER_PARTICLE = 7000;
const MAX_PARTICLES = 90;
/** 레티나 화면에서도 캔버스 해상도는 1.5배까지만 (픽셀 수 = 그리기 비용). */
const MAX_DPR = 1.5;
/** 커서 영향 반경(px)과, 그 안에서 입자가 모여드는 고리 반경. */
const RADIUS = 150;
const RING = 34;
/** 커서 근처 입자끼리 잇는 선의 최대 길이와, 선을 그릴 입자 수 상한. */
const LINK = 70;
const MAX_LINKED = 36;

type P = { x: number; y: number; vx: number; vy: number; hx: number; hy: number; dx: number; dy: number; r: number; gold: boolean };

/**
 * 파란 히어로 배경 위의 입자 효과. 커서 주변으로 점이 모이고, 클릭하면 흩어진다.
 *
 * 성능 설계
 * - 외부 라이브러리 없이 Canvas 2D 1장 + requestAnimationFrame 루프 1개.
 * - 입자 수는 화면 넓이에 비례하되 최대 90개, 캔버스 해상도(DPR)는 최대 1.5배.
 * - 같은 색 점은 한 번에 그린다 (색 2종 → fill 호출 2번).
 * - 연결선은 커서 반경 안의 입자(최대 36개)끼리만 계산한다.
 * - 커서가 히어로 밖에 있으면 30fps로 낮춰 천천히 떠다니기만 한다.
 * - 히어로가 화면 밖으로 스크롤되거나 탭이 숨겨지면 루프를 완전히 멈춘다.
 * - 터치 기기·'동작 줄이기' 설정에서는 애니메이션 없이 정지된 점만 한 번 그린다.
 * - print:hidden → 인쇄물에는 나오지 않는다.
 */
export default function HeroParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const animated = () => !motionMq.matches && fineMq.matches;

    let w = 0;
    let h = 0;
    let ps: P[] = [];
    const mouse = { x: 0, y: 0, on: false };
    let hostRect: DOMRect | null = null;
    let raf = 0;
    let last = 0;
    let inView = true;

    const seed = () => {
      const n = Math.min(MAX_PARTICLES, Math.max(24, Math.round((w * h) / AREA_PER_PARTICLE)));
      ps = Array.from({ length: n }, (_, i) => {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const a = Math.random() * Math.PI * 2;
        const s = 0.08 + Math.random() * 0.12;
        return { x, y, vx: 0, vy: 0, hx: x, hy: y, dx: Math.cos(a) * s, dy: Math.sin(a) * s, r: 0.8 + Math.random() * 1.4, gold: i % 9 === 0 };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hostRect = null;
      seed();
      draw();
    };

    const step = (k: number) => {
      const { x: mx, y: my, on } = mouse;
      for (const p of ps) {
        // 집(home) 좌표는 천천히 떠다니다가 가장자리에서 반대편으로 넘어간다.
        p.hx += p.dx * k;
        p.hy += p.dy * k;
        if (p.hx < -10) { p.hx += w + 20; p.x += w + 20; }
        else if (p.hx > w + 10) { p.hx -= w + 20; p.x -= w + 20; }
        if (p.hy < -10) { p.hy += h + 20; p.y += h + 20; }
        else if (p.hy > h + 10) { p.hy -= h + 20; p.y -= h + 20; }

        // 집으로 돌아가려는 약한 스프링
        p.vx += (p.hx - p.x) * 0.012 * k;
        p.vy += (p.hy - p.y) * 0.012 * k;

        // 커서 반경 안: 고리(RING) 쪽으로 모인다
        if (on) {
          const ex = mx - p.x;
          const ey = my - p.y;
          const d = Math.hypot(ex, ey) || 1;
          if (d < RADIUS) {
            const f = (1 - d / RADIUS) * ((d - RING) / d) * 0.09 * k;
            p.vx += ex * f;
            p.vy += ey * f;
          }
        }

        const damp = Math.pow(0.88, k);
        p.vx *= damp;
        p.vy *= damp;
        p.x += p.vx * k;
        p.y += p.vy * k;
      }
    };

    const scatter = () => {
      for (const p of ps) {
        const ex = p.x - mouse.x;
        const ey = p.y - mouse.y;
        const d = Math.hypot(ex, ey) || 1;
        if (d < RADIUS * 1.4) {
          const f = (1 - d / (RADIUS * 1.4)) * 9;
          p.vx += (ex / d) * f;
          p.vy += (ey / d) * f;
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // 커서 근처 입자끼리 옅은 선
      if (mouse.on) {
        const near: P[] = [];
        for (const p of ps) {
          if (Math.abs(p.x - mouse.x) < RADIUS && Math.abs(p.y - mouse.y) < RADIUS) {
            near.push(p);
            if (near.length >= MAX_LINKED) break;
          }
        }
        ctx.lineWidth = 0.6;
        for (let i = 0; i < near.length; i++) {
          for (let j = i + 1; j < near.length; j++) {
            const d = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y);
            if (d < LINK) {
              ctx.strokeStyle = `rgba(255,255,255,${((1 - d / LINK) * 0.35).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(near[i].x, near[i].y);
              ctx.lineTo(near[j].x, near[j].y);
              ctx.stroke();
            }
          }
        }
      }

      // 같은 색 점은 경로 하나로 모아서 한 번에 채운다
      for (const gold of [false, true]) {
        ctx.fillStyle = gold ? "rgba(214,199,160,0.75)" : "rgba(255,255,255,0.5)";
        ctx.beginPath();
        for (const p of ps) {
          if (p.gold !== gold) continue;
          ctx.moveTo(p.x + p.r, p.y);
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? t - last : 16.7;
      // 커서가 없으면 30fps로 충분
      if (!mouse.on && dt < 32) return;
      last = t;
      step(Math.min(dt / 16.7, 3));
      draw();
    };

    const start = () => {
      if (raf || !animated() || !inView || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => {
      stop();
      mouse.on = false;
      start();
      if (!raf) draw();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !raf) return;
      hostRect ??= host.getBoundingClientRect();
      mouse.x = e.clientX - hostRect.left;
      mouse.y = e.clientY - hostRect.top;
      mouse.on = true;
    };
    const onLeave = () => {
      mouse.on = false;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !raf || !mouse.on) return;
      scatter();
    };
    const onScroll = () => {
      hostRect = null;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(canvas);

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    motionMq.addEventListener("change", sync);
    fineMq.addEventListener("change", sync);
    resize();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      motionMq.removeEventListener("change", sync);
      fineMq.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full print:hidden" />;
}
