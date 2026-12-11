import { sampleCourses } from "@/data/sampleCourses";
import type { CourseRecord, PublicCourse } from "@/types/course";

/** admin_qa를 제거해 공개 화면·인쇄 DOM에 관리자 정보가 절대 들어가지 않게 한다. */
export function toPublic(record: CourseRecord): PublicCourse {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { admin_qa, ...rest } = record;
  return rest;
}

/** Sprint 1: Mock 데이터. Sprint 2에서 Supabase 조회로 교체. */
export function getPublishedCourses(): PublicCourse[] {
  return sampleCourses.filter((c) => c.is_published).map(toPublic);
}

export function getPublishedCourse(id: string): PublicCourse | undefined {
  return getPublishedCourses().find((c) => c.id === id);
}
