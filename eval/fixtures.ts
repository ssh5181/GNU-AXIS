import { sampleCourses } from "@/data/sampleCourses";
import type { AixType, CourseRecord, LevelType, PublicCourse } from "@/types/course";
import { COLLEGE_ORDER } from "@/lib/collegeOrder";

/** 시드 고정 난수 (mulberry32): 실행할 때마다 같은 결과 */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (n: number) => Math.floor(next() * n),
    pick: <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)],
    chance: (p: number) => next() < p,
  };
}

/** 모델이 지어낸 값에 붙이는 표식. 화면으로 가는 결과에 이 표식이 하나라도 있으면 환각이 샌 것 */
export const FAB = "§FAB§";

const AIX: AixType[] = ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"];
const LV: LevelType[] = ["L1", "L2", "L3", "미기재"];
const KW = ["데이터분석", "생성형AI", "윤리", "토론", "프로젝트", "시각화", "프롬프트", "통계", "설계", "글쓰기",
  "코딩", "정책", "마케팅", "헬스케어", "농업", "로봇", "법률", "교육", "디자인", "환경"];

/** 표본 2개를 바탕으로 만든 합성 공개 교과목 n개 (규모 시험용). admin_qa·이메일·배지에는 누출 감지 표식을 심는다. */
export function syntheticCourses(n: number, seed = 1): { records: CourseRecord[]; publics: PublicCourse[] } {
  const r = rng(seed);
  const records: CourseRecord[] = [];
  for (let i = 0; i < n; i++) {
    const base = structuredClone(sampleCourses[i % sampleCourses.length]);
    const types = [...new Set([r.pick(AIX), r.pick(AIX)])];
    const lvl = r.pick(LV.slice(0, 3));
    base.id = `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
    base.updated_at = "2026-12-01T00:00:00Z";
    base.is_published = true;
    base.course_info.college = r.pick(COLLEGE_ORDER);
    base.course_info.department = `학과${i}`;
    base.course_info.course_name_ko = `합성교과목${i}`;
    base.course_info.practice_hours = r.chance(0.5) ? 1 + r.int(3) : 0;
    base.course_info.teaching_methods = base.course_info.practice_hours ? ["실습", "강의"] : ["강의", "토론"];
    base.course_info.professor_email = `leak-email-${i}@example.invalid`;
    base.aix_profile.aix_types = types;
    base.aix_profile.student_target_level = {
      ai_usage: lvl, activity_type: lvl, ai_ethics: r.pick(LV), overall_level: `Level ${lvl.slice(1)}`,
    };
    base.aix_profile.keywords = [...new Set([r.pick(KW), r.pick(KW), r.pick(KW)])].map((k) => `${k}${i % 7}`);
    base.aix_profile.badge.name_ko = `LEAK-BADGE-${i}`;
    base.admin_qa.external_review_summary = `LEAK-ADMINQA-${i}`;
    base.admin_qa.data_warnings = [`LEAK-WARN-${i}`];
    records.push(base);
  }
  const publics = records.map((rec) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { admin_qa, ...rest } = rec;
    return rest as PublicCourse;
  });
  return { records, publics };
}

export const LEAK_MARKERS = ["LEAK-EMAIL", "leak-email", "LEAK-BADGE", "LEAK-ADMINQA", "LEAK-WARN", "admin_qa", "badge"];
