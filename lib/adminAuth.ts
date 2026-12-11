import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { env } from "./env";

const COOKIE = "gnu_axis_admin";
const MAX_AGE_SEC = 60 * 60 * 12; // 12시간

function sign(payload: string): string {
  return createHmac("sha256", `gnu-axis-admin:${env.adminPassword}`).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(input: string): boolean {
  if (!env.adminPassword) return false;
  // 길이 노출을 피하려고 양쪽을 해시한 뒤 비교
  const h = (s: string) => createHmac("sha256", "pw").update(s).digest("base64url");
  return safeEqual(h(input), h(env.adminPassword));
}

export async function startAdminSession(): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SEC;
  const payload = `admin.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export async function endAdminSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (!env.adminPassword) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const i = raw.lastIndexOf(".");
  if (i < 0) return false;
  const payload = raw.slice(0, i);
  const sig = raw.slice(i + 1);
  if (!safeEqual(sig, sign(payload))) return false;
  const exp = Number(payload.split(".")[1]);
  return Number.isFinite(exp) && exp * 1000 > Date.now();
}

/** 서버 액션·라우트 핸들러 첫 줄에서 호출 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error("관리자 인증이 필요합니다. 다시 로그인해 주세요.");
}
