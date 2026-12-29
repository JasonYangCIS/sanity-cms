"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Button } from "@jasonyangcis/core-ui";

export default function LoginButton({ label }: { label?: string | null }) {
  const { t } = useI18n();
  return (
    <Button asChild variant="outline">
      {/* A plain link: prefetching this route would start a Shopify sign-in. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/api/auth/login">{label ?? t.nav.login}</a>
    </Button>
  );
}
