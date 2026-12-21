import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Providers } from "@/components/providers";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const text = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ROWIEE",
  description: "An AI personal teacher that teaches from what you choose to learn.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className={`${display.variable} ${text.variable} ${GeistMono.variable} font-text antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
