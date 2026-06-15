import type { Metadata } from "next";
import { Jua, Gowun_Dodum } from "next/font/google";
import "./globals.css";

// 둥글둥글 귀여운 브랜드 폰트 + 읽기 편한 본문 폰트 (둘 다 한글 지원)
const jua = Jua({
  weight: "400",
  variable: "--font-jua",
  subsets: ["latin"],
});

const gowun = Gowun_Dodum({
  weight: "400",
  variable: "--font-gowun",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "고구마 마켓 🍠",
  description: "우리 동네 따뜻한 중고거래, 고구마 마켓",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${jua.variable} ${gowun.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
