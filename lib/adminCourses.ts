import "server-only";
import type { AdminCourseRow, CourseData, CourseRecord } from "@/types/course";
import { compareCourseKeys, unknownCollegeWarning } from "./courseUtils";
import { normalizeCourseData } from "./normalize";
import { adminDb, REPORTS_BUCKET } from "./supabase";

export type AdminCourse = CourseRecord & { source_pdf_path: string | null };

const fail = (what: string, e: { message: string }) => new Error(`${what}: ${e.message}`);

export async function listAdminCourses(): Promise<AdminCourseRow[]> {
  const { data, error } = await adminDb()
    .from("courses")
    .select("id, report_id, is_published, updated_at, college, department, course_name_ko, operation_status, admin_qa");
  if (error) throw fail("목록 조회 실패", error);
  const rows: AdminCourseRow[] = (data ?? []).map((r) => ({
    id: r.id,
    report_id: r.report_id,
    is_published: r.is_published,
    updated_at: r.updated_at,
    college: r.college ?? "",
    department: r.department ?? "",
    course_name_ko: r.course_name_ko ?? "",
    operation_status: r.operation_status ?? "",
    warning_count: Array.isArray(r.admin_qa?.data_warnings) ? r.admin_qa.data_warnings.length : 0,
  }));
  // 단과대학 → 학과(2027 정원표 공식 순서) → 교과목명
  return rows.sort(compareCourseKeys);
}

export async function getAdminCourse(id: string): Promise<AdminCourse | null> {
  const { data, error } = await adminDb().from("courses").select("*").eq("id", id).maybeSingle();
  if (error) throw fail("교과목 조회 실패", error);
  if (!data) return null;
  return { ...data, ...normalizeCourseData(data) } as AdminCourse;
}

async function reportIdExists(reportId: string, exceptId?: string): Promise<boolean> {
  let q = adminDb().from("courses").select("id").eq("report_id", reportId);
  if (exceptId) q = q.neq("id", exceptId);
  const { data, error } = await q.limit(1);
  if (error) throw fail("보고서 ID 확인 실패", error);
  return (data ?? []).length > 0;
}

/** 파싱 결과를 비공개 초안으로 저장. report_id가 없거나 중복이면 임시 ID를 붙이고 경고를 남긴다. */
export async function insertDraft(input: CourseData, sourcePath: string | null): Promise<string> {
  const data = normalizeCourseData(input);
  const warnings = data.admin_qa.data_warnings;
  const collegeWarning = unknownCollegeWarning(data.course_info.college);
  if (collegeWarning) warnings.push(`[자동 검사] ${collegeWarning}`);
  if (!data.report_id) {
    data.report_id = `DRAFT-${Date.now().toString(36).toUpperCase()}`;
    warnings.push("[자동 검사] 문서에서 보고서 ID를 찾지 못해 임시 ID를 부여했습니다. 승인 전에 수정하세요.");
  } else if (await reportIdExists(data.report_id)) {
    const original = data.report_id;
    data.report_id = `${original}-DUP-${Date.now().toString(36).toUpperCase()}`;
    warnings.push(
      `[자동 검사] 보고서 ID "${original}"가 이미 등록되어 있어 임시 ID로 저장했습니다. 중복 업로드인지 확인하세요.`,
    );
  }

  const { data: row, error } = await adminDb()
    .from("courses")
    .insert({ ...data, is_published: false, source_pdf_path: sourcePath })
    .select("id")
    .single();
  if (error) throw fail("초안 저장 실패", error);
  return row.id;
}

export async function updateCourse(id: string, input: CourseData, publish: boolean): Promise<void> {
  const data = normalizeCourseData(input);
  if (await reportIdExists(data.report_id, id)) {
    throw new Error(`보고서 ID "${data.report_id}"는 다른 교과목이 이미 사용 중입니다.`);
  }
  const { error } = await adminDb()
    .from("courses")
    .update({ ...data, is_published: publish })
    .eq("id", id);
  if (error) throw fail("저장 실패", error);
}

export async function setPublished(id: string, published: boolean): Promise<void> {
  const { error } = await adminDb().from("courses").update({ is_published: published }).eq("id", id);
  if (error) throw fail("공개 상태 변경 실패", error);
}

export async function deleteCourse(id: string): Promise<void> {
  const db = adminDb();
  const { data } = await db.from("courses").select("source_pdf_path").eq("id", id).maybeSingle();
  const { error } = await db.from("courses").delete().eq("id", id);
  if (error) throw fail("삭제 실패", error);
  if (data?.source_pdf_path) {
    await db.storage.from(REPORTS_BUCKET).remove([data.source_pdf_path]);
  }
}

export async function createSignedPdfUrl(path: string): Promise<string | null> {
  const { data } = await adminDb().storage.from(REPORTS_BUCKET).createSignedUrl(path, 60 * 10);
  return data?.signedUrl ?? null;
}
