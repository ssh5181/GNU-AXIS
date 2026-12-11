import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";
import { GNULogo } from "../GNULogo";

export default function AdminFrame({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="min-h-screen bg-ui-bg">
      {/* 관리자 모드 상태 띠 */}
      <div className="h-1 bg-gnu-gold" />
      <header className="border-b border-ui-line bg-ui-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/admin" className="flex items-center gap-2 text-[15px] font-extrabold text-ui-ink">
            <GNULogo variant="emblem-c" className="h-9 w-9" />
            {SITE.name}
            <span className="rounded-full bg-gnu-gold/15 px-2 py-0.5 text-[11px] font-semibold text-gnu-gold">관리자</span>
            <span className="text-[11px] font-medium text-ui-ink-muted">업로드 및 검수</span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/" className="rounded-lg px-3 py-1.5 font-semibold text-ui-ink-muted hover:bg-ui-hover">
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
