import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

export default function AdminFrame({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/admin" className="text-sm font-bold text-slate-900">
            {SITE.name} <span className="font-medium text-slate-500">관리자 · 업로드 및 검수</span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/" className="rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-100">
              공개 화면 보기
            </Link>
            {actions}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-6">{children}</main>
    </div>
  );
}
