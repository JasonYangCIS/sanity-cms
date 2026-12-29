"use client";
import LocaleLink from "@/components/i18n/LocaleLink";
import { useI18n } from "@/components/i18n/LocaleProvider";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <section className="flex flex-col items-start gap-4 py-16">
      <h1 className="text-3xl font-semibold">{t.common.notFoundTitle}</h1>
      <p className="text-muted-foreground">{t.common.notFoundBody}</p>
      <LocaleLink href="/" className="underline">{t.common.backHome}</LocaleLink>
    </section>
  );
}
