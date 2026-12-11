import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CourseDetail from "@/components/CourseDetail";
import CourseSheet from "@/components/CourseSheet";
import { getPublishedCourse, getPublishedCourses } from "@/lib/courses";

export async function generateStaticParams() {
  const ids = (await getPublishedCourses()).map((c) => ({ id: c.id }));
  // Cache Components는 빈 배열을 허용하지 않는다. DB가 비어 있으면 자리표시자 → notFound()
  return ids.length ? ids : [{ id: "_" }];
}

export async function generateMetadata(props: PageProps<"/courses/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const course = await getPublishedCourse(id);
  return { title: course ? `${course.course_info.course_name_ko} | GNU-AXIS` : "GNU-AXIS" };
}

export default async function CoursePage(props: PageProps<"/courses/[id]">) {
  const { id } = await props.params;
  const course = await getPublishedCourse(id);
  if (!course) notFound();

  return (
    <>
      <CourseDetail course={course} />
      {/* 개별 인쇄: 이 교과목 시트만 A4 1~2페이지로 출력 */}
      <div className="print-solo hidden print:block">
        <CourseSheet course={course} />
      </div>
    </>
  );
}
