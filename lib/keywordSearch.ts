import type { PublicCourse } from "@/types/course";

/**
 * AI 추천을 쓸 수 없을 때 쓰는 키워드 검색 (브라우저에서 실행, 네트워크 없음).
 * "경영학과인데 실습 많은 과목" 같은 문장도 받을 수 있게 조사·불용어를 떼고 단어별로 점수를 매긴다.
 */

const SUFFIXES = [
  "이에요", "이예요", "에서는", "인데요", "이라서", "입니다", "합니다", "해요", "예요", "인데", "이고", "에서",
  "으로", "라서", "하는", "되는", "적인", "을", "를", "이", "가", "은", "는", "과", "와", "의", "도", "만", "에", "로",
];

const STOPWORDS = new Set([
  "과목", "교과목", "수업", "강의", "추천", "추천해", "추천해줘", "찾아줘", "싶어요", "싶어", "원해요", "있는", "없는",
  "좋은", "많은", "같은", "관련", "무엇", "어떤", "그리고", "저는", "나는", "제가", "내가", "정도", "조금", "많이",
  "학생", "듣고", "들을", "들을래", "for", "the", "and", "with",
]);

export function tokenize(query: string): string[] {
  const out = new Set<string>();
  for (const raw of query.toLowerCase().split(/[\s,./!?·()"'“”‘’]+/)) {
    let w = raw.trim();
    if (!w) continue;
    for (const s of SUFFIXES) {
      if (w.length > s.length + 1 && w.endsWith(s)) {
        w = w.slice(0, -s.length);
        break;
      }
    }
    if (w.length < 2 || STOPWORDS.has(w)) continue;
    out.add(w);
  }
  return [...out];
}

/** 필드별 가중치: 교과목명·키워드·학과가 가장 중요 */
function fields(c: PublicCourse): Array<[string, number]> {
  const ci = c.course_info;
  const ap = c.aix_profile;
  return [
    [`${ci.course_name_ko} ${ci.course_name_en ?? ""}`, 4],
    [ap.keywords.join(" "), 3],
    [`${ci.department} ${ci.college}`, 3],
    [ap.aix_types.join(" "), 2],
    [`${ci.professor_name} ${ci.teaching_methods.join(" ")} ${c.pedagogy.ai_tools_used.join(" ")}`, 2],
    [`${c.pedagogy.problem_definition} ${c.pedagogy.module_summary}`, 1],
  ];
}

/** 점수 순으로 정렬한 일치 교과목. 맞는 단어가 하나도 없으면 빈 배열. */
export function keywordSearch(courses: readonly PublicCourse[], query: string): PublicCourse[] {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  const scored = courses.map((c, i) => {
    const fs = fields(c).map(([t, w]) => [t.toLowerCase(), w] as const);
    let score = 0;
    for (const tok of tokens) {
      // 같은 단어는 가장 높은 가중치 필드 하나만 센다
      const best = Math.max(0, ...fs.filter(([t]) => t.includes(tok)).map(([, w]) => w));
      score += best;
    }
    return { c, score, i };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((s) => s.c);
}
