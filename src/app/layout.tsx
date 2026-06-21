import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { DebugPanel } from "@/components/debug/debug-panel";
import { GlobalErrorBoundary } from "@/components/error-boundary-wrapper";
import { ThemeProvider } from "@/components/theme-provider";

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
  title: {
    default: "AI Study App",
    template: "%s | AI Study App",
  },
  description: "AI-powered study tool for students",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AI Study App",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="bg-background text-foreground ring-ring fixed top-2 left-2 z-100 -translate-y-full rounded-md px-3 py-2 text-sm font-medium transition-transform focus:translate-y-0 focus:ring-2"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <GlobalErrorBoundary>{children}</GlobalErrorBoundary>
          <DebugPanel />
        </ThemeProvider>
      </body>
    </html>
  );
}
