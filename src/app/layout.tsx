import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OpenClaw Data Visualiser",
  description: "Browse persona data and MCP tool definitions",
};

const themeScript = `
  (function() {
    var theme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.className} antialiased`}>
        <header className="border-b border-[var(--border)] sticky top-0 bg-[var(--background)] z-50">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                OC
              </div>
              <span className="font-semibold">OpenClaw Data Visualiser</span>
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/personas" className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                Personas
              </Link>
              <Link href="/skills" className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                Skills
              </Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
