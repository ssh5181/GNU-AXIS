import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { insertDraft } from "@/lib/adminCourses";
import { hasAdminDb, hasGemini } from "@/lib/env";
import { parseReportPdf } from "@/lib/gemini";
import { adminDb, REPORTS_BUCKET } from "@/lib/supabase";

// Gemini 파싱은 수십 초~수 분 걸릴 수 있다 (Vercel 함수 최대 실행 시간)
export const maxDuration = 300;

/**
 * POST /api/parse-report  { path: string, filename?: string }
 * Storage `reports` 버킷에 올라간 PDF를 Gemini로 파싱해 비공개 초안으로 저장하고 { id }를 돌려준다.
 * PDF 본문은 Vercel 요청 크기 제한(4.5MB)을 피하려고 브라우저가 Storage로 직접 업로드한다.
 */
export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 401 });
  }
  if (!hasAdminDb() || !hasGemini()) {
    return NextResponse.json({ error: "Supabase 또는 Gemini 환경 변수가 설정되지 않았습니다." }, { status: 503 });
  }

  const body = (await req.json().catch(() => ({}))) as { path?: unknown; filename?: unknown };
  const path = typeof body.path === "string" ? body.path : "";
  if (!path.startsWith("uploads/") || path.includes("..")) {
    return NextResponse.json({ error: "잘못된 파일 경로입니다." }, { status: 400 });
  }
  const filename = typeof body.filename === "string" ? body.filename.slice(0, 200) : path;

  try {
    const { data: pdf, error } = await adminDb().storage.from(REPORTS_BUCKET).download(path);
    if (error || !pdf) throw new Error(`업로드된 PDF를 찾지 못했습니다: ${error?.message ?? ""}`);

    const parsed = await parseReportPdf(new Blob([pdf], { type: "application/pdf" }), filename);
    const id = await insertDraft(parsed, path);
    return NextResponse.json({ id, warnings: parsed.admin_qa.data_warnings.length });
  } catch (e) {
    console.error("[parse-report]", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
