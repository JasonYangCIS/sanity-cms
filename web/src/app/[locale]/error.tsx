"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Button } from "@jasonyangcis/core-ui";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  return (
    <section className="flex flex-col items-start gap-4 py-16">
      <h1 className="text-3xl font-semibold">{t.common.errorTitle}</h1>
      <p className="text-muted-foreground">{t.common.errorBody}</p>
      <Button onClick={() => reset()}>{t.common.tryAgain}</Button>
    </section>
  );
}
