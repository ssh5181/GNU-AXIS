"use client";

import type { AdminCourseRow } from "@/types/course";
import { logout } from "@/app/admin/actions";
import AdminFrame from "./AdminFrame";
import CourseTable from "./CourseTable";
import Uploader from "./Uploader";

export default function AdminDashboard({
  courses,
  missing,
  loadError,
}: {
  courses: AdminCourseRow[];
  missing: string[];
  loadError: string | null;
}) {
  return (
    <AdminFrame
      actions={
        <form action={logout}>
          <button className="rounded-lg px-3 py-1.5 text-slate-600 ring-1 ring-slate-300 hover:bg-slate-100">로그아웃</button>
        </form>
      }
    >
      {missing.length > 0 && (
        <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          설정되지 않은 환경 변수: <span className="font-mono">{missing.join(", ")}</span>. 해당 기능(DB 저장·AI 파싱)이 동작하지 않습니다.
        </div>
      )}
      {loadError && (
        <div className="mb-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{loadError}</div>
      )}
      <Uploader />
      <CourseTable courses={courses} />
    </AdminFrame>
  );
}
