import type { PublicCourse } from "@/types/course";
import { buildReasonTags, type ReasonTag } from "./reasons";

/**
 * 브라우저 쪽 마지막 관문: /api/recommend 응답을 이 브라우저가 가진 공개 교과목과 대조한다.
 * 모르는 ID·중복은 버리고, 태그는 표시 직전에 교과목 데이터로 다시 만든다. 응답의 다른 필드(문장 등)는 쓰지 않는다.
 */
export function resolveClientItems(
  items: unknown,
  courses: readonly PublicCourse[],
): { courses: PublicCourse[]; tags: Record<string, ReasonTag[]> } {
  if (!Array.isArray(items)) throw new Error("bad response");
  const byId = new Map(courses.map((c) => [c.id, c]));
  const picked: PublicCourse[] = [];
  const tags: Record<string, ReasonTag[]> = {};
  for (const raw of items) {
    const it = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const course = typeof it.id === "string" ? byId.get(it.id) : undefined;
    if (!course || tags[course.id]) continue;
    picked.push(course);
    tags[course.id] = buildReasonTags(course, {
      codes: Array.isArray(it.codes) ? it.codes.filter((c): c is string => typeof c === "string") : [],
      aixType: typeof it.aixType === "string" ? it.aixType : undefined,
      keywords: Array.isArray(it.keywords) ? it.keywords.filter((k): k is string => typeof k === "string") : [],
    });
  }
  return { courses: picked, tags };
}
