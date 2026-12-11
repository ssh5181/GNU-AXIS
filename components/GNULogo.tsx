"use client";

/* eslint-disable @next/next/no-img-element -- 정적 SVG 로고는 최적화 없이 그대로 쓴다 (브랜드 키트 원본) */
import { useState } from 'react'

type Variant = 'signature' | 'signature-ko' | 'signature-en' | 'emblem-a' | 'emblem-b' | 'emblem-c'

/**
 * 엠블럼 색 모드
 * - auto: 브라우저 테마를 따름 (라이트 GNU Blue, 다크 흰색). 화면 UI 기본값
 * - color: GNU Blue 고정. 인쇄물·흰 배경
 * - white: 흰색 고정. GNU Blue 표지·간지 등 색 배경
 */
export type EmblemTone = 'auto' | 'color' | 'white'

/** 공식 CI PDF(BS07 시그니처, 원형 엠블럼)에서 추출한 벡터 원본 (docs/CI_ASSETS.md) */
const SIGNATURE_SRC = {
  signature: '/assets/gnu-signature-vertical.svg', // BS07 국영문 세로조합
  'signature-ko': '/assets/gnu-signature-vertical-ko.svg',
  'signature-en': '/assets/gnu-signature-vertical-en.svg',
} as const

const TONE_SUFFIX: Record<EmblemTone, string> = { auto: '-adaptive', color: '', white: '-white' }

const isSignature = (v: Variant): v is keyof typeof SIGNATURE_SRC => v.startsWith('signature')

function srcOf(variant: Variant, tone: EmblemTone) {
  if (isSignature(variant)) return SIGNATURE_SRC[variant]
  // emblem-a | emblem-b | emblem-c: 배경 없는(녹아웃 투명) 엠블럼
  return `/assets/gnu-${variant}${TONE_SUFFIX[tone]}.svg`
}

interface Props {
  variant?: Variant
  className?: string
  /** 엠블럼 색 모드 (시그니처에는 적용되지 않음) */
  tone?: EmblemTone
}

/**
 * GNU CI 에셋. 파일이 없거나 로드에 실패하면 깨진 이미지 대신 SVG 텍스트 폴백을 보여준다.
 * 시그니처 비율 변형 금지 규정에 따라 항상 object-contain으로 표시한다.
 */
export function GNULogo({ variant = 'signature', className = '', tone = 'auto' }: Props) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    const color = tone === 'white' ? '#ffffff' : 'var(--gnu-blue)'
    const sub = tone === 'white' ? '#ffffff' : 'var(--ui-ink)'
    if (isSignature(variant)) {
      return (
        <svg viewBox="0 0 120 64" className={className} role="img" aria-label="경상국립대학교">
          <circle cx="60" cy="16" r="13" fill="none" stroke={color} strokeWidth="2.5" />
          <text x="60" y="20.5" textAnchor="middle" fontSize="11" fontWeight="800" fill={color}>GNU</text>
          <text x="60" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill={sub}>경상국립대학교</text>
          <text x="60" y="57" textAnchor="middle" fontSize="6.4" letterSpacing="0.3" fill={sub}>
            GYEONGSANG NATIONAL UNIVERSITY
          </text>
        </svg>
      )
    }
    return (
      <svg viewBox="0 0 100 100" className={className} role="img" aria-label="GNU 엠블럼">
        <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeWidth="4" />
        <circle cx="50" cy="50" r="36" fill="none" stroke={color} strokeWidth="1.5" />
        <text x="50" y="58" textAnchor="middle" fontSize="24" fontWeight="800" fill={color}>GNU</text>
      </svg>
    )
  }

  return (
    <img
      src={srcOf(variant, tone)}
      alt={isSignature(variant) ? '경상국립대학교' : 'GNU 엠블럼'}
      className={`object-contain ${className}`}
      onError={() => setFailed(true)}
    />
  )
}
