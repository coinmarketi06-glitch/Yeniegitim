import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KapasiteMax - Öğren ve Geliş",
  description: "Oyunlaştırılmış eğitim platformu: Öğren, geliş!",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "KapasiteMax",
    statusBarStyle: "black-translucent",
  },
};

export const viewport = {
  themeColor: "#0a0f1c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import { QueryProvider } from "@/providers/QueryProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${outfit.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground bg-[url('/bg-pattern.png')] bg-fixed">
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
