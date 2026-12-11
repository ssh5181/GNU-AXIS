import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

const opts = { auth: { persistSession: false, autoRefreshToken: false } };

/** 공개 조회용 (anon 키, RLS + 컬럼 권한으로 admin_qa 접근 불가) */
export function publicDb(): SupabaseClient {
  return createClient(env.supabaseUrl, env.supabaseAnonKey, opts);
}

/** 관리자용 (service_role 키, RLS 우회). 서버 액션·라우트 핸들러에서 인증 후에만 사용. */
export function adminDb(): SupabaseClient {
  return createClient(env.supabaseUrl, env.supabaseServiceKey, opts);
}

export const REPORTS_BUCKET = "reports";
