"use client";
import Link from "next/link";
import type { ComponentProps } from "react";
import { useI18n } from "./LocaleProvider";

/** `next/link` that keeps the visitor in their language. */
export default function LocaleLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { href: localize } = useI18n();
  return <Link href={localize(href)} {...props} />;
}
