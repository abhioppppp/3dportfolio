import type { Metadata, Viewport } from "next";
import { Geologica } from "next/font/google";
import { colors } from "@/config/tokens";
import { seo } from "@/data";
import { ANNOUNCER_ID } from "@/lib/a11y/announce";
import { knownSiteUrl } from "@/lib/seo";
import "./globals.css";

const geologica = Geologica({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geologica",
});

const siteUrl = knownSiteUrl();

/** Canonical URLs need the domain (T-25): until it is known they are left out rather than guessed. */
export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: siteUrl, alternates: { canonical: "/" } } : {}),
  title: seo.title,
  description: seo.description,
  openGraph: {
    type: "profile",
    title: seo.title,
    description: seo.description,
    siteName: "Abhinav Anand",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
};

export const viewport: Viewport = {
  themeColor: colors.void,
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geologica.variable}>
      <body>
        {children}
        {/* The single polite live region (§M.4): explicit changes only, never passive scroll. */}
        <div id={ANNOUNCER_ID} aria-live="polite" aria-atomic="true" className="sr-only" />
      </body>
    </html>
  );
}
