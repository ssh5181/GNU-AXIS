"use client";

import { useMemo, useState } from "react";
import type { PublicCourse } from "@/types/course";
import {
  AIX_TYPES,
  EMPTY_FILTERS,
  LEVELS,
  STATUSES,
  collegeOptions,
  courseStats,
  filterCourses,
  semesterLabel,
  sortForGuidebook,
  statusShort,
  uniqueSorted,
  type CourseFilters,
} from "@/lib/courseUtils";
import CourseCard from "./CourseCard";
import PrintButton from "./PrintButton";
import PrintGuidebook from "./PrintGuidebook";
import Link from "next/link";
import { FEATURES, SITE } from "@/lib/site";
import { GNULogo } from "./GNULogo";
import AxisExplainer from "./AxisExplainer";
import { axisStepStats } from "@/lib/axis";
import HeroParticles from "./effects/HeroParticles";
import TiltEffects from "./effects/TiltEffects";
import AiRecommend, { type AiResult } from "./AiRecommend";
import SelfDiagnosis from "./SelfDiagnosis";
import { LEVEL_NAME } from "@/lib/reasons";
import { LEVEL_DESCRIPTION } from "@/lib/diagnosis";
import Jinu from "./Jinu";
import { JINU } from "@/lib/jinu";

const SOURCE_LABEL: Record<AiResult["source"], string> = {
  ai: "AI 추천",
  keyword: "키워드 검색",
  diagnosis: "자가진단 추천",
};

export default function BrowseClient({ courses }: { courses: PublicCourse[] }) {
  const [filters, setFilters] = useState<CourseFilters>(EMPTY_FILTERS);
  const sorted = useMemo(() => sortForGuidebook(courses), [courses]);
  const filtered = useMemo(() => filterCourses(sorted, filters), [sorted, filters]);
  const stats = courseStats(courses);
  const axisStats = useMemo(() => axisStepStats(courses), [courses]);
  const isFiltered = Object.values(filters).some(Boolean);
  const [tab, setTab] = useState<"ai" | "diagnosis" | "manual">("ai");
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [diagResult, setDiagResult] = useState<AiResult | null>(null);
  const result = tab === "ai" ? aiResult : tab === "diagnosis" ? diagResult : null;
  const shown = tab === "manual" ? filtered : (result?.courses ?? sorted);
  const isSubset = tab === "manual" ? isFiltered : Boolean(result);
  const reset = () =>
    tab === "ai" ? setAiResult(null) : tab === "diagnosis" ? setDiagResult(null) : setFilters(EMPTY_FILTERS);

  const colleges = collegeOptions(courses.map((c) => c.course_info.college));
  const semesters = uniqueSorted(courses.map((c) => c.course_info.scheduled_sem));
  const set = (k: keyof CourseFilters) => (v: string) => setFilters((f) => ({ ...f, [k]: v }));

  return (
    <>
      <div className="print:hidden">
        {/* 히어로 헤더 */}
        <header className="relative isolate overflow-hidden bg-gnu-blue text-white">
          <HeroParticles />
          <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-6">
            <nav className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-semibold tracking-wide text-white/85">
                <GNULogo variant="emblem-c" tone="white" className="h-9 w-9" />
                {/* 폭 390px 미만 휴대폰에서는 배지를 학교명 아래로 내려 오른쪽 버튼과 겹치지 않게 한다 */}
                <span className="flex items-center gap-2 whitespace-nowrap max-[389px]:flex-col max-[389px]:items-start max-[389px]:gap-0.5">
                  <span className="max-[389px]:leading-tight">{SITE.university}</span>{" "}
                  <span className="rounded bg-gnu-gold px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
                    {SITE.name}
                  </span>
                </span>
              </p>
              <div className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- 국립대학육성사업 공식 로고 원본 SVG */}
                <img
                  src="/assets/nudp-signature-white-ko.svg"
                  alt="국립대학육성사업"
                  width={323}
                  height={49}
                  className="mr-2 hidden h-6 w-auto lg:block"
                />
                <PrintButton label="A4 가이드북 인쇄" />
                <Link
                  href="/admin"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/50 hover:bg-white/15"
                >
                  관리자
                </Link>
              </div>
            </nav>
            <h1 className="mt-8 text-3xl font-extrabold leading-tight sm:text-4xl">AI-X 교과목 가이드</h1>
            <p className="mt-2 max-w-2xl text-white/85">
              국립대학육성사업으로 개발·인증된 경상국립대학교 AI-X 교과목을 탐색하고, A4 가이드북으로 바로 인쇄하세요.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Stat label="누적 교과목" value={stats.total} />
              <Stat label="참여 단과대학" value={stats.colleges} />
              {FEATURES.digitalBadge && <Stat label="디지털 배지 연계" value={stats.badges} />}
            </div>
            {/* 안내자 지누: 넓은 화면에서만, 글자와 겹치지 않는 오른쪽 아래 */}
            <div className="pointer-events-none absolute bottom-3 right-5 hidden md:block" aria-hidden>
              <p className="jinu-bubble absolute -left-40 top-6 w-max rounded-2xl bg-white px-3 py-1.5 text-sm font-bold text-gnu-grey shadow-lg">
                AI 수업, 같이 찾아봐요!
              </p>
              <Jinu pose={JINU.duo} eager className="h-44 w-auto lg:h-52" />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 py-6">
          {/* AXIS 교육체계 소개 */}
          <AxisExplainer stats={axisStats} />

          {/* 교과목 찾기: AI 추천(기본) / 직접 찾기(필터) */}
          <section className="mt-6 rounded-2xl border border-ui-line bg-ui-surface p-4 sm:p-6">
            <div role="tablist" aria-label="교과목 찾기 방식" className="mb-5 inline-flex rounded-xl bg-ui-bg p-1 text-sm font-semibold">
              <Tab active={tab === "ai"} onClick={() => setTab("ai")}>
                AI 추천
              </Tab>
              <Tab active={tab === "diagnosis"} onClick={() => setTab("diagnosis")}>
                30초 자가진단
              </Tab>
              <Tab active={tab === "manual"} onClick={() => setTab("manual")}>
                직접 찾기
              </Tab>
            </div>

            {tab === "ai" ? (
              <AiRecommend courses={sorted} onResult={setAiResult} />
            ) : tab === "diagnosis" ? (
              <SelfDiagnosis courses={sorted} onResult={setDiagResult} />
            ) : (
              <>
                <input
                  type="search"
                  value={filters.query}
                  onChange={(e) => set("query")(e.target.value)}
                  placeholder="교과목명, 학과, 교수명, 키워드로 검색"
                  className="w-full rounded-lg border border-ui-line bg-ui-surface px-4 py-2.5 text-sm text-ui-ink outline-none focus:border-gnu-blue focus:ring-2 focus:ring-gnu-blue/20"
                />
                <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-5">
                  <Select label="단과대학" value={filters.college} onChange={set("college")} options={colleges.map((c) => [c, c])} />
                  <Select label="AI-X 유형" value={filters.aixType} onChange={set("aixType")} options={AIX_TYPES.map((t) => [t, t])} />
                  <Select label="목표 역량 수준" value={filters.level} onChange={set("level")} options={LEVELS.map((l) => [l, l])} />
                  <Select label="운영 상태" value={filters.status} onChange={set("status")} options={STATUSES.map((s) => [s, statusShort(s)])} />
                  <Select label="개설 학기" value={filters.semester} onChange={set("semester")} options={semesters.map((s) => [s, semesterLabel(s)])} />
                </div>
              </>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ui-line pt-3 text-sm text-ui-ink-muted">
              <span>
                {result ? (
                  <>
                    {SOURCE_LABEL[result.source]} <b className="text-gnu-blue">{shown.length}</b>개
                    {" · "}
                    {result.source === "diagnosis" ? result.query : `“${result.query}”`}
                    {shown.length > 0 && " (인쇄 시 이 목록만 수록)"}
                  </>
                ) : (
                  <>
                    <b className="text-gnu-blue">{shown.length}</b>개 교과목
                    {isSubset && " (필터 적용됨 · 인쇄 시 이 목록만 수록)"}
                  </>
                )}
              </span>
              {isSubset && (
                <button type="button" onClick={reset} className="font-medium text-gnu-blue hover:underline">
                  {tab === "manual" ? "필터 초기화" : "전체 교과목 보기"}
                </button>
              )}
            </div>
            {result?.level && (
              <p role="status" className="mt-3 rounded-lg bg-gnu-blue/10 px-3 py-2 text-sm text-ui-ink">
                <b className="text-gnu-blue">
                  예상 역량 수준 {result.level} {LEVEL_NAME[result.level]}
                </b>{" "}
                · {LEVEL_DESCRIPTION[result.level]}
              </p>
            )}
            {result?.source === "keyword" && (
              <p role="status" className="mt-2 rounded-lg bg-ui-bg px-3 py-2 text-xs text-ui-ink-muted">
                지금은 AI 추천을 사용할 수 없어 입력한 단어로 찾은 결과를 보여 드려요.
              </p>
            )}
          </section>

          {/* 카드 그리드 */}
          {shown.length ? (
            <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((c) => (
                <CourseCard key={c.id} course={c} reasons={result?.tags[c.id]} />
              ))}
            </section>
          ) : result ? (
            <EmptyState>
              딱 맞는 교과목을 찾지 못했어요. {tab === "ai" ? "조금 다르게 적어 보거나" : "답을 바꿔 보거나"}{" "}
              <button type="button" onClick={() => setTab("manual")} className="font-medium text-gnu-blue hover:underline">
                직접 찾기
              </button>
              에서 조건을 골라 보세요.
            </EmptyState>
          ) : (
            <EmptyState>
              조건에 맞는 교과목이 없어요.{" "}
              <button type="button" onClick={reset} className="font-medium text-gnu-blue hover:underline">
                필터 초기화
              </button>
              로 전체 목록을 다시 볼 수 있어요.
            </EmptyState>
          )}
        </main>
      </div>

      <TiltEffects />
      <PrintGuidebook courses={shown.length ? shown : sorted} filtered={isSubset && shown.length > 0} />
    </>
  );
}

/** 결과 없음: 돋보기 든 지누가 다른 방법을 안내 */
function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-12 flex flex-col items-center text-center">
      <Jinu pose={JINU.search} className="h-32 w-auto" />
      <p className="mt-4 max-w-md text-ui-ink-muted">{children}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-white/15 px-4 py-2 ring-1 ring-white/30">
      <p className="text-xs text-white/80">{label}</p>
      <p className="text-2xl font-extrabold">{value}</p>
    </div>
  );
}

function Tab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`rounded-lg px-4 py-1.5 transition-colors ${
        active ? "bg-gnu-blue text-white" : "text-ui-ink-muted hover:text-ui-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<[string, string]>;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-ui-ink-muted">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-ui-line bg-ui-surface px-2.5 py-2 text-sm text-ui-ink outline-none focus:border-gnu-blue"
      >
        <option value="">전체</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
