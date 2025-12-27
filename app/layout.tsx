import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppDataProvider } from "@/lib/appDataContext";
import { ConditionalAppShell } from "@/components/ConditionalAppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "第三屆雷丁小學雞問題大賽",
  description: "第三屆雷丁小學雞問題大賽 - 問答比賽控制台 + 題庫管理",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppDataProvider>
          <ConditionalAppShell>{children}</ConditionalAppShell>
        </AppDataProvider>
      </body>
    </html>
  );
}
