import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zand & Zon · Natural-fibre clothing from verified brands",
  description:
    "Curated marketplace for natural-fibre clothing. Linen, organic cotton, wool, hemp, silk and cashmere from verified brands. One basket, one checkout.",
  icons: { icon: "/assets/logo-mark.svg" },
};

export const viewport: Viewport = {
  themeColor: "#1F2A24",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} antialiased`}>
      <body className="min-h-dvh bg-linen text-forest font-sans">{children}</body>
    </html>
  );
}
