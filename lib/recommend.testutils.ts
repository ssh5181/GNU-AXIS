import type { CourseRecord, PublicCourse } from "@/types/course";

/** lib/courses.ts의 toPublic과 같지만 server-only를 피하려고 테스트 전용으로 둔다. */
export function toPublicForTest(record: CourseRecord): PublicCourse {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { admin_qa, ...rest } = record;
  return rest;
}
