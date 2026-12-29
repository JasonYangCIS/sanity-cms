"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import useSWR from "swr";
import LocaleLink from "@/components/i18n/LocaleLink";
import styles from "./AccountMenu.module.scss";

interface MeResponse {
  authenticated: boolean;
  customer?: { firstName?: string; emailAddress?: { emailAddress?: string } };
}

const fetcher = async (url: string): Promise<MeResponse> => {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) return { authenticated: false };
  return (await res.json()) as MeResponse;
};

export default function AccountMenu() {
  const { t } = useI18n();
  const { data } = useSWR<MeResponse>("/api/customer", fetcher, { revalidateOnFocus: false });

  if (!data?.authenticated) {
    return (
      // A plain link: prefetching this route would start a Shopify sign-in.
      // eslint-disable-next-line @next/next/no-html-link-for-pages
      <a href="/api/auth/login" className={styles.iconBtn} aria-label={t.nav.login}>
        <UserIcon />
      </a>
    );
  }

  const name =
    data.customer?.firstName ??
    data.customer?.emailAddress?.emailAddress ??
    t.nav.account;

  return (
    <div className="flex items-center gap-2">
      <LocaleLink href="/account" className={styles.nameLink}>
        {name}
      </LocaleLink>
      <form action="/api/auth/logout" method="post">
        <button type="submit" className={styles.exitBtn}>
          {t.nav.exit}
        </button>
      </form>
    </div>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
    </svg>
  );
}
