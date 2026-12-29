"use client";
import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, INTL_LOCALES, localePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export default function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

/** The current language, its interface strings and a path localizer. */
export function useI18n() {
  const locale = useContext(LocaleContext);
  return {
    locale,
    intl: INTL_LOCALES[locale],
    t: getDictionary(locale),
    href: (path: string) => localePath(locale, path),
  };
}
