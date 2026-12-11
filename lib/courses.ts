import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sampleCourses } from "@/data/sampleCourses";
import type { CourseRecord, PublicCourse } from "@/types/course";
import { sortForGuidebook } from "./courseUtils";
import { hasPublicDb } from "./env";
import { publicDb } from "./supabase";

export const COURSES_TAG = "courses";

/** 공개 조회 시 가져오는 컬럼. admin_qa·source_pdf_path는 목록에 없고 DB 권한도 없다. */
const PUBLIC_COLUMNS =
  "id, report_id, created_at, updated_at, is_published, course_info, aix_profile, pedagogy, assessment, curriculum_roadmap";

/** admin_qa를 제거해 공개 화면·인쇄 DOM에 관리자 정보가 절대 들어가지 않게 한다. */
export function toPublic(record: CourseRecord | PublicCourse): PublicCourse {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { admin_qa, ...rest } = record as CourseRecord;
  return rest;
}

/**
 * 승인된 교과목 목록.
 * Supabase 환경 변수가 없으면 Sprint 1 Mock 데이터로 대체한다(로컬 미리보기용).
 */
export async function getPublishedCourses(): Promise<PublicCourse[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(COURSES_TAG);

  if (!hasPublicDb()) {
    return sortForGuidebook(sampleCourses.filter((c) => c.is_published).map(toPublic));
  }

  const { data, error } = await publicDb()
    .from("courses")
    .select(PUBLIC_COLUMNS)
    .eq("is_published", true);
  if (error) throw new Error(`교과목 조회 실패: ${error.message}`);
  // 방어적으로 한 번 더 admin_qa 제거. 정렬은 DB가 아니라 2027 정원표 공식 순서(lib/collegeOrder.ts)로 한다.
  return sortForGuidebook((data as unknown as PublicCourse[]).map(toPublic));
}

export async function getPublishedCourse(id: string): Promise<PublicCourse | undefined> {
  return (await getPublishedCourses()).find((c) => c.id === id);
}
