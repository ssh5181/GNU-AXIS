import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-2xl font-bold">관리자 업로드 · 검수 게이트</h1>
      <p className="mt-3 text-slate-600">PDF 업로드와 Gemini 파싱 검수 화면은 Sprint 2에서 구현됩니다.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-blue-700 hover:underline">
        ← 교과목 탐색으로
      </Link>
    </main>
  );
}
