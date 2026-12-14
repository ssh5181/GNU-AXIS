import "server-only";
import { GoogleGenAI, ThinkingLevel, createUserContent } from "@google/genai";
import type { PublicCourse } from "@/types/course";
import { env } from "./env";
import { isModelNotFound } from "./gemini";
import {
  RECOMMEND_SYSTEM_PROMPT,
  buildCatalog,
  buildUserPrompt,
  catalogFingerprint,
  recommendSchema,
  resolveRecommendation,
} from "./recommendCore";

/** Gemini 응답 대기 한도. 넘기면 실패로 보고 화면이 키워드 검색으로 넘어간다. */
const TIMEOUT_MS = 12_000;

/** 같은 질문은 다시 묻지 않는다 (속도·비용). 카탈로그가 바뀌면 키가 달라진다. */
const cache = new Map<string, string[]>();
const CACHE_MAX = 300;

export function cachedRecommendation(courses: readonly PublicCourse[], query: string): string[] | undefined {
  const hit = cache.get(cacheKey(courses, query));
  return hit && [...hit];
}

const cacheKey = (courses: readonly PublicCourse[], query: string) =>
  `${catalogFingerprint(courses)}\u0000${query.toLowerCase()}`;

/**
 * 학생 요청에 맞는 교과목 ID 목록 (잘 맞는 순).
 * 반환값은 언제나 `courses` 안에 있는 ID뿐이다. 모델 문장은 화면에 쓰지 않는다.
 */
export async function recommendCourses(courses: readonly PublicCourse[], query: string): Promise<string[]> {
  if (!courses.length) return [];
  const catalog = buildCatalog(courses);
  const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

  const request = (model: string) =>
    ai.models.generateContent({
      model,
      contents: createUserContent(buildUserPrompt(catalog, query)),
      config: {
        systemInstruction: RECOMMEND_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: recommendSchema(catalog.keys),
        // 고르기만 하면 되는 일이라 생각 단계를 줄여 응답을 빠르게 한다.
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        maxOutputTokens: 512,
        abortSignal: AbortSignal.timeout(TIMEOUT_MS),
      },
    });

  let res;
  try {
    res = await request(env.geminiModel);
  } catch (e) {
    const fallback = env.geminiFallbackModel;
    if (!isModelNotFound(e) || !fallback || fallback === env.geminiModel) throw e;
    console.warn(`[recommend] ${env.geminiModel} 사용 불가, ${fallback}로 재시도`);
    res = await request(fallback);
  }

  const ids = resolveRecommendation(res.text, catalog);

  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
  cache.set(cacheKey(courses, query), ids);
  return ids;
}
