import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminFrame from "@/components/admin/AdminFrame";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/adminAuth";
import { listAdminCourses } from "@/lib/adminCourses";
import { env, hasAdminDb, missingEnv } from "@/lib/env";

export const metadata: Metadata = { title: "관리자 | GNU-AXIS", robots: { index: false } };

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFrame><p className="py-20 text-center text-ui-ink-muted">불러오는 중…</p></AdminFrame>}>
      <AdminGate />
    </Suspense>
  );
}

async function AdminGate() {
  await connection(); // 환경 변수·세션을 요청 시점에 읽는다
  const missing = missingEnv();

  if (!env.adminPassword) {
    return (
      <AdminFrame>
        <SetupNotice missing={missing} />
      </AdminFrame>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;

  let courses: Awaited<ReturnType<typeof listAdminCourses>> = [];
  let loadError: string | null = null;
  if (hasAdminDb()) {
    try {
      courses = await listAdminCourses();
    } catch (e) {
      loadError = (e as Error).message;
    }
  }
  return <AdminDashboard courses={courses} missing={missing} loadError={loadError} />;
}

function SetupNotice({ missing }: { missing: string[] }) {
  return (
    <div className="rounded-2xl border border-amber-300 dark:border-amber-400/40 bg-amber-50 dark:bg-amber-400/10 p-6 text-amber-900 dark:text-amber-300">
      <h2 className="text-lg font-bold">관리자 환경 설정이 필요합니다</h2>
      <p className="mt-2 text-sm">아래 환경 변수를 설정한 뒤 다시 배포(또는 개발 서버 재시작)해 주세요.</p>
      <ul className="mt-3 list-inside list-disc font-mono text-sm">
        {missing.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </div>
  );
}
