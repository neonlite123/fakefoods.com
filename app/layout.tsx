import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FakeFoods — 음식 말고, 기분을 주문하세요",
  description:
    "음식 배달 시뮬레이션이에요. 둘러보고, 주문하고, 결제하고, 배달을 따라가 보세요 — 전부 진짜가 아니고, 그게 핵심이에요.",
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <div className="mx-auto w-full max-w-lg flex-1 flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
