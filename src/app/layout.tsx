import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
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
  title: "CricBoard - Professional Cricket Scoring Platform",
  description: "Enterprise-level cricket scoring, live ball-by-ball updates, tournament management, and analytics",
  keywords: ["cricket", "scoring", "live scoring", "tournament", "analytics", "ball-by-ball", "CricBoard"],
  authors: [{ name: "CricBoard Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "CricBoard - Professional Cricket Scoring Platform",
    description: "Enterprise-level cricket scoring, live ball-by-ball updates, tournament management, and analytics",
    siteName: "CricBoard",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CricBoard - Professional Cricket Scoring Platform",
    description: "Enterprise-level cricket scoring, live ball-by-ball updates, tournament management, and analytics",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}