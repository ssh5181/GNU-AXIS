import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AdminFrame from "@/components/admin/AdminFrame";
import CourseEditor from "@/components/admin/CourseEditor";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/adminAuth";
import { createSignedPdfUrl, getAdminCourse } from "@/lib/adminCourses";
import { hasAdminDb } from "@/lib/env";

export const metadata: Metadata = { title: "교과목 검수 | GNU-AXIS 관리자", robots: { index: false } };

export default function EditCoursePage(props: PageProps<"/admin/courses/[id]">) {
  return (
    <Suspense fallback={<AdminFrame><p className="py-20 text-center text-ui-ink-muted">불러오는 중…</p></AdminFrame>}>
      <EditorGate params={props.params} />
    </Suspense>
  );
}

async function EditorGate({ params }: { params: PageProps<"/admin/courses/[id]">["params"] }) {
  if (!(await isAdmin())) return <LoginForm />;
  const { id } = await params;

  if (!hasAdminDb()) {
    return (
      <AdminFrame>
        <p className="py-20 text-center text-ui-ink-muted">Supabase 환경 변수가 설정되지 않았습니다.</p>
      </AdminFrame>
    );
  }
  const course = /^[0-9a-f-]{36}$/i.test(id) ? await getAdminCourse(id) : null;
  if (!course) {
    return (
      <AdminFrame>
        <div className="py-20 text-center">
          <p className="text-ui-ink-muted">교과목을 찾지 못했습니다.</p>
          <Link href="/admin" className="mt-3 inline-block font-semibold text-gnu-blue hover:underline">
            ← 관리자 홈으로
          </Link>
        </div>
      </AdminFrame>
    );
  }
  const pdfUrl = course.source_pdf_path ? await createSignedPdfUrl(course.source_pdf_path) : null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, created_at, updated_at, is_published, source_pdf_path, ...data } = course;

  return (
    <AdminFrame>
      <CourseEditor id={course.id} initial={data} isPublished={is_published} updatedAt={updated_at} pdfUrl={pdfUrl} />
    </AdminFrame>
  );
}
