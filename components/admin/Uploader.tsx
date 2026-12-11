"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createUploadUrl } from "@/app/admin/actions";

type Stage = "대기" | "업로드" | "AI 파싱" | "완료" | "실패";
interface Job {
  key: string;
  file: File;
  stage: Stage;
  progress: number; // 업로드 진행률 0~100
  startedAt?: number;
  courseId?: string;
  warnings?: number;
  error?: string;
}

const CONCURRENCY = 2;
const MAX_BYTES = 50 * 1024 * 1024;

function putWithProgress(url: string, file: File, onProgress: (p: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("content-type", "application/pdf");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`업로드 실패 (${xhr.status}) ${xhr.responseText}`)));
    xhr.onerror = () => reject(new Error("업로드 중 네트워크 오류"));
    xhr.send(file);
  });
}

export default function Uploader() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const running = useRef(new Set<string>());
  const inputRef = useRef<HTMLInputElement>(null);
  const [now, setNow] = useState(0);

  const patch = (key: string, p: Partial<Job>) => setJobs((js) => js.map((j) => (j.key === key ? { ...j, ...p } : j)));

  // 파싱 경과 시간 표시용
  const parsing = jobs.some((j) => j.stage === "AI 파싱" || j.stage === "업로드");
  useEffect(() => {
    if (!parsing) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [parsing]);

  async function run(job: Job) {
    try {
      patch(job.key, { stage: "업로드", startedAt: Date.now() });
      const signed = await createUploadUrl(job.file.name);
      if (!signed.ok) throw new Error(signed.error);
      await putWithProgress(signed.signedUrl, job.file, (p) => patch(job.key, { progress: p }));

      patch(job.key, { stage: "AI 파싱", progress: 100, startedAt: Date.now() });
      const res = await fetch("/api/parse-report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: signed.path, filename: job.file.name }),
      });
      const body = (await res.json().catch(() => ({}))) as { id?: string; warnings?: number; error?: string };
      if (!res.ok || !body.id) throw new Error(body.error ?? `파싱 실패 (${res.status})`);
      patch(job.key, { stage: "완료", courseId: body.id, warnings: body.warnings });
      router.refresh();
    } catch (e) {
      patch(job.key, { stage: "실패", error: (e as Error).message });
    }
  }

  // 대기열 처리 (동시 CONCURRENCY건)
  useEffect(() => {
    const active = jobs.filter((j) => j.stage === "업로드" || j.stage === "AI 파싱").length;
    const next = jobs.filter((j) => j.stage === "대기" && !running.current.has(j.key)).slice(0, CONCURRENCY - active);
    for (const j of next) {
      running.current.add(j.key);
      void run(j);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const added: Job[] = Array.from(list).map((file) => {
      const key = `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`;
      if (!/\.pdf$/i.test(file.name)) return { key, file, stage: "실패", progress: 0, error: "PDF 파일이 아닙니다." };
      if (file.size > MAX_BYTES) return { key, file, stage: "실패", progress: 0, error: "50MB를 넘는 파일입니다." };
      return { key, file, stage: "대기", progress: 0 };
    });
    setJobs((js) => [...added, ...js]);
  }

  const elapsed = (j: Job) => (j.startedAt && now > j.startedAt ? Math.round((now - j.startedAt) / 1000) : 0);

  return (
    <section className="rounded-2xl border border-ui-line bg-ui-surface p-5">
      <h2 className="text-base font-bold">결과보고서 PDF 업로드</h2>
      <p className="mt-1 text-sm text-ui-ink-muted">
        여러 파일을 한 번에 올릴 수 있습니다. 파싱된 결과는 <b>비공개 초안</b>으로 저장되며, 검수 후 승인해야 공개됩니다.
      </p>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-10 text-center transition ${
          dragOver ? "border-gnu-blue bg-ui-hover" : "border-ui-line hover:border-gnu-blue hover:bg-ui-hover"
        }`}
      >
        <p className="font-semibold text-ui-ink">PDF를 여기로 끌어다 놓거나 클릭해서 선택</p>
        <p className="mt-1 text-xs text-ui-ink-muted">파일당 최대 50MB · 동시에 {CONCURRENCY}건씩 처리</p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {jobs.length > 0 && (
        <ul className="mt-4 divide-y divide-ui-line rounded-xl border border-ui-line">
          {jobs.map((j) => (
            <li key={j.key} className="px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-medium">{j.file.name}</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                    j.stage === "완료"
                      ? "bg-emerald-100 dark:bg-emerald-400/15 text-emerald-800 dark:text-emerald-300"
                      : j.stage === "실패"
                        ? "bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-400"
                        : "bg-ui-hover text-gnu-blue"
                  }`}
                >
                  {j.stage}
                  {(j.stage === "업로드" || j.stage === "AI 파싱") && ` · ${elapsed(j)}초`}
                </span>
              </div>
              {(j.stage === "업로드" || j.stage === "AI 파싱" || j.stage === "대기") && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ui-bg">
                  {j.stage === "AI 파싱" ? (
                    <div className="h-full w-1/3 animate-pulse rounded-full bg-gnu-blue" />
                  ) : (
                    <div className="h-full rounded-full bg-gnu-blue transition-all" style={{ width: `${j.progress}%` }} />
                  )}
                </div>
              )}
              {j.stage === "AI 파싱" && (
                <p className="mt-1 text-xs text-ui-ink-muted">Gemini가 보고서를 분석하고 있습니다. 보통 30초~2분 걸립니다.</p>
              )}
              {j.stage === "완료" && j.courseId && (
                <p className="mt-1 text-xs">
                  {j.warnings ? <span className="text-amber-700 dark:text-amber-300">검수 경고 {j.warnings}건 · </span> : null}
                  <Link href={`/admin/courses/${j.courseId}`} className="font-semibold text-gnu-blue hover:underline">
                    검수 화면 열기 →
                  </Link>
                </p>
              )}
              {j.error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{j.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
