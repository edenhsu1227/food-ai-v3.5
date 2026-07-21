import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Food AI v3",
  description: "家庭食材、庫存與料理成本管理"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
