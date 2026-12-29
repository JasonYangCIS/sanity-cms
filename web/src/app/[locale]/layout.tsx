import { draftMode } from "next/headers";
import PreviewMode from "@/components/preview/PreviewMode";
import { notFound } from "next/navigation";
import LocaleProvider from "@/components/i18n/LocaleProvider";
import { INTL_LOCALES, LOCALES, isLocale, toLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Metadata } from "next";
import { Orbitron, Inter, JetBrains_Mono } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { serializeJsonLd } from "@/lib/blog/json-ld";
import { SanityLive } from "@/sanity/lib/live";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  return {
    title: { default: "Builder Shop", template: "%s · Builder Shop" },
    description: getDictionary(locale).meta.description,
    metadataBase: new URL(process.env.APP_ORIGIN ?? "http://localhost:3000"),
  };
}

const siteUrl = new URL(process.env.APP_ORIGIN ?? "http://localhost:3000").origin;
const siteJsonLd = (locale: Locale) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Builder Shop",
      url: siteUrl,
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Builder Shop",
      url: siteUrl,
      publisher: { "@id": `${siteUrl}/#organization` },
      inLanguage: INTL_LOCALES[locale],
    },
  ],
});

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { isEnabled: isPreview } = await draftMode();

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${jetbrainsMono.variable} ${orbitron.variable} h-full`}
    >
      <body>
        <LocaleProvider locale={locale}>
        <div className="atmosphere" aria-hidden="true" />
        <div className="glyph-strip glyph-strip--left" aria-hidden="true">
          <div className="glyph-strip__inner">
            {"⌁ ▰ ◉ ⟁ ⌬ ⊹ ✦ ⟁ ▰ ⌁ ◉ ⌬ ✦ ⟁ ⌁ ⊹ ▰ ◉ ⌬ ⟁ ✦ ⌁ ▰ ◉ ⟁ ⌬ ⊹ ✦ ⟁ ▰ ⌁ ◉ ⌬ ✦ ⟁ ⌁ ⊹ ▰ ◉ ⌬ ⟁ ✦ ".repeat(2)}
          </div>
        </div>
        <div className="site-shell">
          <a className="skip-link" href="#main-content">{t.common.skipToContent}</a>
          <Header locale={locale} />
          <main id="main-content" className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-14">
            {children}
          </main>
          <Footer locale={locale} />
        </div>
        {/* Render JSON-LD as raw HTML to avoid React 19's script-element warning.
            Crawlers parse this from the DOM; it doesn't need to execute. */}
        <div
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `<script type="application/ld+json">${serializeJsonLd(siteJsonLd(locale))}</script>`,
          }}
        />
        </LocaleProvider>
        <SanityLive includeDrafts={isPreview} />
        {isPreview && <PreviewMode />}
      </body>
    </html>
  );
}
