import type { Locale } from "@/i18n/config";

/** Storefront `@inContext` code. Shopify answers in the store default for languages it lacks. */
export const shopifyLanguage = (locale: Locale) => locale.toUpperCase();
