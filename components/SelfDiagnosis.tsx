"use client";

import { useState } from "react";
import type { PublicCourse } from "@/types/course";
import { COLLEGE_ORDER } from "@/lib/collegeOrder";
import {
  EXPERIENCE_OPTIONS,
  GOAL_OPTIONS,
  METHOD_OPTIONS,
  diagnose,
  type DiagnosisAnswers,
  type Method,
} from "@/lib/diagnosis";
import type { AiResult } from "./AiRecommend";

/** 30초 자가진단: 4개 질문 → 역량 수준 추정 → 교과목 데이터로 즉시 추천 (AI 호출 없음) */
export default function SelfDiagnosis({
  courses,
  onResult,
}: {
  courses: PublicCourse[];
  onResult: (r: AiResult) => void;
}) {
  const [a, setA] = useState<DiagnosisAnswers>({ college: "", experience: "", goal: "", method: "any" });
  const ready = Boolean(a.experience && a.goal);

  function submit() {
    if (!ready) return;
    const r = diagnose(courses, a);
    const goal = GOAL_OPTIONS.find((o) => o.id === a.goal);
    const parts = [a.college || "단과대학 미정", goal?.aixType, `${r.level} 수준`].filter(Boolean);
    onResult({ query: parts.join(" · "), courses: r.courses, tags: r.tags, source: "diagnosis", level: r.level });
  }

  return (
    <div>
      <h2 className="text-xl font-extrabold text-ui-ink sm:text-2xl">30초 자가진단</h2>
      <p className="mt-1 text-sm text-ui-ink-muted">
        질문 네 개에 답하면 UNESCO AI 역량프레임워크 기준으로 내 수준을 가늠하고, 맞는 교과목을 바로 골라 드려요.
      </p>

      <ol className="mt-5 space-y-5">
        <Question n={1} title="어느 단과대학 소속인가요?">
          <select
            value={a.college}
            onChange={(e) => setA((x) => ({ ...x, college: e.target.value }))}
            className="w-full max-w-sm rounded-lg border border-ui-line bg-ui-surface px-2.5 py-2 text-sm text-ui-ink outline-none focus:border-gnu-blue"
          >
            <option value="">아직 정하지 않았어요 / 선택 안 함</option>
            {COLLEGE_ORDER.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Question>

        <Question n={2} title="AI를 얼마나 써 봤나요?">
          <Choices
            name="experience"
            value={a.experience}
            options={EXPERIENCE_OPTIONS.map((o) => [o.id, o.label])}
            onChange={(v) => setA((x) => ({ ...x, experience: v }))}
          />
        </Question>

        <Question n={3} title="이 수업에서 무엇을 얻고 싶나요?">
          <Choices
            name="goal"
            value={a.goal}
            options={GOAL_OPTIONS.map((o) => [o.id, o.label])}
            onChange={(v) => setA((x) => ({ ...x, goal: v }))}
          />
        </Question>

        <Question n={4} title="어떤 수업 방식이 좋나요?">
          <Choices
            name="method"
            value={a.method}
            options={METHOD_OPTIONS.map((o) => [o.id, o.label])}
            onChange={(v) => setA((x) => ({ ...x, method: v as Method }))}
          />
        </Question>
      </ol>

      <button
        type="button"
        onClick={submit}
        disabled={!ready}
        className="mt-5 rounded-xl bg-gnu-blue px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
      >
        결과 보기
      </button>
      {!ready && <span className="ml-3 text-xs text-ui-ink-muted">2번과 3번에 답해 주세요.</span>}
    </div>
  );
}

function Question({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li>
      <p className="mb-2 text-sm font-semibold text-ui-ink">
        <span className="mr-1.5 text-gnu-blue">{n}.</span>
        {title}
      </p>
      {children}
    </li>
  );
}

function Choices({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: string;
  options: Array<[string, string]>;
  onChange: (v: string) => void;
}) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-2">
      {options.map(([id, label]) => {
        const on = value === id;
        return (
          <label
            key={id}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gnu-blue/40 ${
              on ? "border-gnu-blue bg-gnu-blue text-white" : "border-ui-line text-ui-ink-muted hover:border-gnu-blue hover:text-gnu-blue"
            }`}
          >
            <input type="radio" name={name} value={id} checked={on} onChange={() => onChange(id)} className="sr-only" />
            {label}
          </label>
        );
      })}
    </div>
  );
}
