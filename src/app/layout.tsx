import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "タスク管理",
  description: "個人用のシンプルなタスク管理アプリ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <Link href="/" className="tap flex items-center text-lg font-bold">
              タスク管理
            </Link>
            <div className="flex gap-1 text-sm">
              <Link href="/" className="tap flex items-center rounded-md px-3 hover:bg-slate-100">
                タスク
              </Link>
              <Link
                href="/categories"
                className="tap flex items-center rounded-md px-3 hover:bg-slate-100"
              >
                カテゴリ
              </Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
