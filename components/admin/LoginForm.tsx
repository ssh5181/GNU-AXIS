"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import AdminFrame from "./AdminFrame";

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <AdminFrame>
      <form action={action} className="mx-auto mt-16 max-w-sm rounded-2xl border border-ui-line bg-ui-surface p-6">
        <h1 className="text-lg font-bold">관리자 로그인</h1>
        <p className="mt-1 text-sm text-ui-ink-muted">결과보고서 업로드와 검수는 관리자만 할 수 있습니다.</p>
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          placeholder="관리자 비밀번호"
          className="mt-4 w-full rounded-lg border border-ui-line px-3 py-2 text-sm outline-none focus:border-gnu-blue focus:ring-2 focus:ring-gnu-blue/20"
        />
        {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button
          disabled={pending}
          className="mt-4 w-full rounded-lg bg-gnu-blue px-4 py-2 text-sm font-semibold text-white hover:bg-gnu-blue/90 disabled:opacity-60"
        >
          {pending ? "확인 중…" : "로그인"}
        </button>
      </form>
    </AdminFrame>
  );
}
