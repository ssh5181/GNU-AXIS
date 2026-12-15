/* eslint-disable @next/next/no-img-element -- 작은 정적 WebP라 최적화 파이프라인 없이 그대로 쓴다 (인쇄 DOM에서도 같은 태그를 씀) */
import type { JinuPose } from "@/lib/jinu";

/**
 * 지누 캐릭터 이미지. 장식용이라 기본은 alt=""(스크린리더가 건너뜀).
 * 매뉴얼 규정상 비율·색을 바꾸지 않도록 object-contain만 쓰고 filter는 넣지 않는다.
 */
export default function Jinu({
  pose,
  className = "",
  alt = "",
  eager = false,
}: {
  pose: JinuPose;
  className?: string;
  alt?: string;
  /** 첫 화면에 바로 보이는 이미지만 true */
  eager?: boolean;
}) {
  return (
    <img
      src={pose.src}
      width={pose.width}
      height={pose.height}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={`select-none object-contain ${className}`}
    />
  );
}
