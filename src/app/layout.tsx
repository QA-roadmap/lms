import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import { VisualEditing } from "next-sanity/visual-editing";
import { draftMode } from "next/headers";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
// Meta Business Manager → Brand Safety → Domains → "Meta-tag verification" code.
const FB_DOMAIN_VERIFICATION = "irrbtdixfz733r053auech9iirqclw";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DEFAULT_TITLE = "QA Roadmap — курси з тестування ПЗ та автоматизації QA";
const DEFAULT_DESCRIPTION =
  "Покрокові курси для тих, хто хоче побудувати кар'єру в QA — від основ ручного тестування до автоматизації на Selenium і Playwright.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "uk_UA",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  other: { "facebook-domain-verification": FB_DOMAIN_VERIFICATION },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isEnabled: isDraftMode } = await draftMode();

  return (
    <html lang="uk" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var t=localStorage.getItem('theme');if(t==='light'&&location.pathname.indexOf('/academy/')===0)document.documentElement.classList.add('light');})();`,
          }}
        />
        <noscript>
          <style>{".reveal,.words .w,.rise-letters span,.drop-in{opacity:1!important;filter:none!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="bg-background font-sans text-foreground antialiased">
        <ThemeProvider>{children}</ThemeProvider>
        <SmoothScroll />
        {isDraftMode && <VisualEditing />}
      </body>
      {GTM_ID && <GoogleTagManager gtmId={GTM_ID} />}
    </html>
  );
}
