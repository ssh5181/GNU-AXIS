import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GNU-AXIS | 경상국립대학교 AI-X 교과목 가이드",
  description: "경상국립대학교 AI-X 교과목 소개 및 A4 가이드북 인쇄 웹앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 print:bg-white">{children}</body>
    </html>
  );
}
