"use client";

import { useRef, useState } from "react";
import type { PublicCourse } from "@/types/course";
import { keywordSearch } from "@/lib/keywordSearch";
import { MAX_QUERY_LENGTH } from "@/lib/recommendCore";
import { buildReasonTags, type ReasonInput, type ReasonTag } from "@/lib/reasons";
import type { Level } from "@/lib/diagnosis";
import Jinu from "./Jinu";
import { JINU } from "@/lib/jinu";

export interface AiResult {
  query: string;
  courses: PublicCourse[];
  /** 교과목 ID → 추천 이유 태그 (문구는 모두 교과목 데이터에서 만든 것) */
  tags: Record<string, ReasonTag[]>;
  /** ai: Gemini 추천 / keyword: AI 실패로 키워드 검색 전환 / diagnosis: 30초 자가진단 */
  source: "ai" | "keyword" | "diagnosis";
  /** 자가진단으로 추정한 역량 수준 */
  level?: Level;
}

/** 예시 프롬프트 (누르면 입력창에 채워짐). 디지털 배지는 아직 운영 전이라 언급하지 않는다. */
export const EXAMPLE_PROMPTS = [
  "사회과학 전공인데 AI는 거의 처음이에요",
  "실습 위주로 AI 도구를 직접 써 보는 수업",
  "데이터를 AI로 분석해 보는 교과목",
  "AI 윤리와 책임을 함께 생각해 보는 과목",
  "생성형 AI로 무언가를 만들어 보는 수업",
];

const CLIENT_TIMEOUT_MS = 15_000;

/**
 * "어떤 AI-X 교과목을 찾으시나요?" 입력 패널.
 * 서버는 공개 교과목 ID만 돌려주고, 여기서도 받은 ID를 현재 목록과 대조해 모르는 ID는 버린다.
 * AI가 실패하면(설정 없음·호출 제한·오류·시간 초과) 자동으로 키워드 검색 결과를 보여 준다.
 */
export default function AiRecommend({
  courses,
  onResult,
}: {
  courses: PublicCourse[];
  onResult: (r: AiResult) => void;
}) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const reqRef = useRef<AbortController | null>(null);

  async function submit(text = query) {
    const q = text.trim();
    if (!q || loading) return;
    reqRef.current?.abort();
    const ctrl = new AbortController();
    reqRef.current = ctrl;
    const timer = setTimeout(() => ctrl.abort(), CLIENT_TIMEOUT_MS);
    setLoading(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(String(res.status));
      const { items } = (await res.json()) as { items?: unknown };
      if (!Array.isArray(items)) throw new Error("bad response");
      const byId = new Map(courses.map((c) => [c.id, c]));
      const picked: PublicCourse[] = [];
      const tags: Record<string, ReasonTag[]> = {};
      for (const it of items as Array<Partial<ReasonInput> & { id?: unknown }>) {
        const course = typeof it?.id === "string" ? byId.get(it.id) : undefined;
        if (!course || tags[course.id]) continue;
        picked.push(course);
        // 서버가 검증한 근거라도, 표시 직전에 이 브라우저의 교과목 데이터로 한 번 더 확인해 태그를 만든다
        tags[course.id] = buildReasonTags(course, {
          codes: Array.isArray(it.codes) ? it.codes.filter((c) => typeof c === "string") : [],
          aixType: typeof it.aixType === "string" ? it.aixType : undefined,
          keywords: Array.isArray(it.keywords) ? it.keywords.filter((k) => typeof k === "string") : [],
        });
      }
      onResult({ query: q, courses: picked, tags, source: "ai" });
    } catch {
      onResult({ query: q, courses: keywordSearch(courses, q), tags: {}, source: "keyword" });
    } finally {
      clearTimeout(timer);
      if (reqRef.current === ctrl) setLoading(false);
    }
  }

  function fillExample(p: string) {
    setQuery(p);
    inputRef.current?.focus();
  }

  return (
    <div>
      <div className="flex items-center gap-4">
        <Jinu pose={JINU.ai} className="hidden h-16 w-auto shrink-0 sm:block" />
        <div>
          <h2 className="text-xl font-extrabold text-ui-ink sm:text-2xl">어떤 AI-X 교과목을 찾으시나요?</h2>
          <p className="mt-1 text-sm text-ui-ink-muted">
            학과, AI를 써 본 경험, 듣고 싶은 수업을 편하게 적어 주세요. 가이드에 수록된 교과목 안에서만 골라 드려요.
          </p>
        </div>
      </div>

      <form
        className="mt-4 flex items-end gap-2 rounded-2xl border border-ui-line bg-ui-bg p-2 focus-within:border-gnu-blue focus-within:ring-2 focus-within:ring-gnu-blue/20"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor="ai-query" className="sr-only">
          찾고 싶은 교과목 설명
        </label>
        <textarea
          id="ai-query"
          ref={inputRef}
          rows={2}
          value={query}
          maxLength={MAX_QUERY_LENGTH}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="학과나 자신의 AI 활용 역량을 적어 보세요. 예: 경영학과 2학년이고 ChatGPT로 과제 정리만 해 봤어요."
          className="min-h-12 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-ui-ink outline-none placeholder:text-ui-ink-muted"
        />
        <button
          type="submit"
          disabled={!query.trim() || loading}
          className="shrink-0 rounded-xl bg-gnu-blue px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          {loading ? "찾는 중…" : "추천받기"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="예시 질문">
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => fillExample(p)}
            className="rounded-full border border-ui-line px-3 py-1.5 text-xs text-ui-ink-muted hover:border-gnu-blue hover:text-gnu-blue"
          >
            {p}
          </button>
        ))}
      </div>
      {loading && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-gnu-blue/10 px-4 py-3" aria-hidden>
          <Jinu pose={JINU.study} eager className="jinu-bob h-14 w-auto shrink-0" />
          <p className="text-sm font-semibold text-ui-ink">
            지누가 수록 교과목 가운데에서 골라 보고 있어요<span className="jinu-dots" />
          </p>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {loading ? "추천 교과목을 찾는 중입니다." : ""}
      </p>
    </div>
  );
}
