import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GNU-AXIS | 경상국립대학교 AI-X 교과목 가이드",
  description: "경상국립대학교 AI-X 교과목 소개 및 A4 가이드북 인쇄 웹앱",
  icons: {
    icon: [
      { url: "/assets/gnu-emblem-c-adaptive.svg", type: "image/svg+xml" },
      { url: "/assets/gnu-emblem-c.png", sizes: "any" },
    ],
    apple: "/assets/gnu-emblem-c.png",
  },
  openGraph: { images: "/assets/gnu-signature-vertical.png" },
};

export const viewport: Viewport = {
  themeColor: "#009edb",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full bg-ui-bg text-ui-ink print:bg-white print:text-gnu-grey">{children}</body>
    </html>
  );
}
