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
  title: "Belonging Collective — Community Opportunities",
  description:
    "Discover welcoming community opportunities to connect, take part, and belong.",
};

export const viewport: Viewport = {
  // Explicit (rather than relying on the Next.js default) so the site never
  // gets a stray override that breaks mobile scaling, and so we can opt into
  // safe-area insets. Never disable pinch-zoom — WCAG 1.4.4 requires it.
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#059669",
  colorScheme: "light",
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
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
