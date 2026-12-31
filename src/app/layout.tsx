import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BriefReady — Know what was asked. See what's missing.",
  description:
    "Transform vague client messages into verified, editable project briefs with source-quote citations, vague-word detection, and prioritized clarification questions.",
  applicationName: "BriefReady",
  authors: [{ name: "Team Nothing#" }],
  keywords: [
    "project brief",
    "requirements intelligence",
    "freelancer scoping",
    "AI project scoping",
    "BriefReady",
    "Code of Duty",
  ],
};

export const viewport: Viewport = {
  themeColor: "#070B14",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen font-sans">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
