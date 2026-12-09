import type { Metadata, Viewport } from "next";
import { Geologica } from "next/font/google";
import { colors } from "@/config/tokens";
import { seo } from "@/data";
import "./globals.css";

const geologica = Geologica({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geologica",
});

export const metadata: Metadata = {
  title: seo.title,
  description: seo.description,
  // Canonical URLs, Open Graph and JSON-LD arrive in Phase 3, once the domain (T-25) is known.
};

export const viewport: Viewport = {
  themeColor: colors.void,
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geologica.variable}>
      <body>{children}</body>
    </html>
  );
}
