"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { CourseData } from "@/types/course";
import { checkPassword, endAdminSession, requireAdmin, startAdminSession } from "@/lib/adminAuth";
import { deleteCourse, getAdminCourse, setPublished, updateCourse } from "@/lib/adminCourses";
import { COURSES_TAG } from "@/lib/courses";
import { normalizeCourseData, publishBlockers } from "@/lib/normalize";
import { RateLimiter } from "@/lib/rateLimit";
import { adminDb, REPORTS_BUCKET } from "@/lib/supabase";

export type ActionResult = { ok: true } | { ok: false; error: string };

const toError = (e: unknown): ActionResult => ({ ok: false, error: (e as Error).message || "알 수 없는 오류" });

// 로그인 "실패"만 센다. 서버 인스턴스마다 따로 세므로 완전한 전역 제한은 아니다.
const loginFailures = new RateLimiter({ max: 5, windowMs: 10 * 60_000 });

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const pw = String(formData.get("password") ?? "");
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const gate = loginFailures.peek(ip);
  if (!gate.ok) return `로그인에 여러 번 실패했습니다. ${Math.ceil(gate.retryAfterSec / 60)}분 뒤에 다시 시도해 주세요.`;
  if (!checkPassword(pw)) {
    loginFailures.take(ip);
    return "비밀번호가 올바르지 않습니다.";
  }
  await startAdminSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endAdminSession();
  redirect("/admin");
}

/** 브라우저가 PDF를 Storage에 직접 올릴 수 있는 1회용 서명 URL 발급 */
export async function createUploadUrl(
  filename: string,
): Promise<{ ok: true; path: string; signedUrl: string } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!/\.pdf$/i.test(filename)) return { ok: false, error: "PDF 파일만 업로드할 수 있습니다." };
    const d = new Date();
    const path = `uploads/${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.pdf`;
    const { data, error } = await adminDb().storage.from(REPORTS_BUCKET).createSignedUploadUrl(path);
    if (error || !data) throw new Error(`업로드 URL 발급 실패: ${error?.message ?? ""}`);
    return { ok: true, path: data.path, signedUrl: data.signedUrl };
  } catch (e) {
    return toError(e) as { ok: false; error: string };
  }
}

export async function saveCourse(id: string, input: CourseData, publish: boolean): Promise<ActionResult> {
  try {
    await requireAdmin();
    const data = normalizeCourseData(input);
    if (publish) {
      const missing = publishBlockers(data);
      if (missing.length) return { ok: false, error: `승인 전에 필수 항목을 채워 주세요: ${missing.join(", ")}` };
    }
    await updateCourse(id, data, publish);
    updateTag(COURSES_TAG);
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}

export async function togglePublished(id: string, published: boolean): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (published) {
      const course = await getAdminCourse(id);
      if (!course) return { ok: false, error: "교과목을 찾지 못했습니다." };
      const missing = publishBlockers(course);
      if (missing.length) return { ok: false, error: `공개 전에 필수 항목을 채워 주세요: ${missing.join(", ")}` };
    }
    await setPublished(id, published);
    updateTag(COURSES_TAG);
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}

export async function removeCourse(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await deleteCourse(id);
    updateTag(COURSES_TAG);
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
