import "server-only";

/** 환경 변수 존재 여부. 값 자체는 절대 클라이언트로 보내지 않는다. */
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash",
  /** 기본 모델이 404(신규 사용자 미제공 등)일 때 재시도할 모델 */
  geminiFallbackModel: process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite",
  adminPassword: process.env.ADMIN_SECRET_PASSWORD ?? "",
};

export const hasPublicDb = () => Boolean(env.supabaseUrl && env.supabaseAnonKey);
export const hasAdminDb = () => Boolean(env.supabaseUrl && env.supabaseServiceKey);
export const hasGemini = () => Boolean(env.geminiApiKey);

export function missingEnv(): string[] {
  const m: string[] = [];
  if (!env.supabaseUrl) m.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!env.supabaseAnonKey) m.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!env.supabaseServiceKey) m.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!env.geminiApiKey) m.push("GEMINI_API_KEY");
  if (!env.adminPassword) m.push("ADMIN_SECRET_PASSWORD");
  return m;
}
