import type { Metadata } from "next";

import { ThemeProvider } from "@/components/layout/theme-provider";
import { sans, mono } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: "Learn Anything",
  description:
    "A home for first-principles explanations, interactive visualisers, and the things worth learning.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
