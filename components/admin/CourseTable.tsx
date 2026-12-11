"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { AdminCourseRow } from "@/types/course";
import { removeCourse, togglePublished } from "@/app/admin/actions";

export default function CourseTable({ courses }: { courses: AdminCourseRow[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const act = (id: string, fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setBusyId(id);
    setError(null);
    start(async () => {
      const r = await fn();
      if (!r.ok) setError(r.error ?? "실패했습니다.");
      router.refresh();
      setBusyId(null);
    });
  };

  const published = courses.filter((c) => c.is_published).length;

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-base font-bold">등록 교과목 관리</h2>
        <p className="text-sm text-slate-500">
          전체 {courses.length}건 · 공개 {published}건 · 초안 {courses.length - published}건
        </p>
      </div>
      {error && <p className="mx-5 mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {courses.length === 0 ? (
        <p className="border-t border-slate-100 px-5 py-10 text-center text-sm text-slate-500">아직 등록된 교과목이 없습니다.</p>
      ) : (
        <div className="overflow-x-auto border-t border-slate-100">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">보고서 ID</th>
                <th className="px-4 py-2 font-medium">교과목</th>
                <th className="px-4 py-2 font-medium">단과대학 · 학과</th>
                <th className="px-4 py-2 font-medium">경고</th>
                <th className="px-4 py-2 font-medium">공개</th>
                <th className="px-4 py-2 font-medium">수정일</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((c) => {
                const busy = pending && busyId === c.id;
                return (
                  <tr key={c.id} className={busy ? "opacity-50" : ""}>
                    <td className="px-4 py-2.5 font-mono text-xs">{c.report_id}</td>
                    <td className="px-4 py-2.5 font-medium">
                      <Link href={`/admin/courses/${c.id}`} className="hover:text-blue-700 hover:underline">
                        {c.course_name_ko || "(교과목명 없음)"}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {c.college} · {c.department}
                    </td>
                    <td className="px-4 py-2.5">
                      {c.warning_count > 0 ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                          {c.warning_count}건
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">없음</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        disabled={busy}
                        onClick={() => act(c.id, () => togglePublished(c.id, !c.is_published))}
                        className={`relative h-6 w-11 rounded-full transition ${c.is_published ? "bg-emerald-500" : "bg-slate-300"}`}
                        aria-label={c.is_published ? "비공개로 전환" : "공개로 전환"}
                        title={c.is_published ? "공개 중 (클릭하면 비공개)" : "비공개 (클릭하면 공개)"}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                            c.is_published ? "left-[22px]" : "left-0.5"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-500">
                      {new Date(c.updated_at).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Seoul" })}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Link href={`/admin/courses/${c.id}`} className="mr-3 text-blue-700 hover:underline">
                        수정
                      </Link>
                      <button
                        disabled={busy}
                        onClick={() => {
                          if (confirm(`"${c.course_name_ko}"을(를) 삭제할까요? 원본 PDF도 함께 삭제됩니다.`)) {
                            act(c.id, () => removeCourse(c.id));
                          }
                        }}
                        className="text-red-600 hover:underline"
                      >
                        삭제
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
