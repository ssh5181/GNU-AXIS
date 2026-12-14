import { NextResponse } from "next/server";
import { getPublishedCourses } from "@/lib/courses";
import { hasGemini } from "@/lib/env";
import { RateLimiter } from "@/lib/rateLimit";
import { cachedRecommendation, recommendCourses } from "@/lib/recommend";
import { sanitizeQuery } from "@/lib/recommendCore";

export const maxDuration = 30;

// 캐시에 없는 질문(실제 Gemini 호출)만 센다.
const perIpMinute = new RateLimiter({ max: 6, windowMs: 60_000 });
const perIpDay = new RateLimiter({ max: 60, windowMs: 24 * 60 * 60_000 });
const globalHour = new RateLimiter({ max: 400, windowMs: 60 * 60_000 }, 1);

/**
 * POST /api/recommend  { query: string }
 * → 200 { items: { id, codes, aixType?, keywords? }[] }  공개 교과목 ID와 검증된 근거 코드 (잘 맞는 순)
 * → 4xx/5xx { error }       화면은 이때 키워드 검색으로 전환한다.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { query?: unknown };
  const query = sanitizeQuery(body.query);
  if (!query) return NextResponse.json({ error: "질문을 입력해 주세요." }, { status: 400 });
  if (!hasGemini()) return NextResponse.json({ error: "AI 추천이 설정되지 않았습니다." }, { status: 503 });

  const courses = await getPublishedCourses();
  const cached = cachedRecommendation(courses, query);
  if (cached) return NextResponse.json({ items: cached });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  for (const [limiter, key] of [
    [perIpMinute, ip],
    [perIpDay, ip],
    [globalHour, "all"],
  ] as const) {
    const r = limiter.take(key);
    if (!r.ok) {
      return NextResponse.json(
        { error: "요청이 많아 잠시 AI 추천을 쉬고 있어요." },
        { status: 429, headers: { "Retry-After": String(r.retryAfterSec) } },
      );
    }
  }

  try {
    return NextResponse.json({ items: await recommendCourses(courses, query) });
  } catch (e) {
    console.error("[recommend] 실패:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "AI 추천을 불러오지 못했습니다." }, { status: 502 });
  }
}
