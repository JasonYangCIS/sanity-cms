"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { cn } from "@/utils/cn";
import { formatMoney } from "@/utils/date";
import type { PriceDisplayProps } from "./PriceDisplay.types";
import styles from "./PriceDisplay.module.scss";

export default function PriceDisplay({ price, compareAtPrice, className }: PriceDisplayProps) {
  const { t, intl } = useI18n();
  const isOnSale = compareAtPrice && Number(compareAtPrice.amount) > Number(price.amount);
  return (
    <span className={cn("inline-flex items-baseline gap-2", className)}>
      <span className={`t-display ${styles.amount}`}>
        {formatMoney(price.amount, price.currencyCode, intl)}
      </span>
      {isOnSale && (
        <span className={`t-mono line-through ${styles.compare}`} aria-label={t.product.originalPrice}>
          {formatMoney(compareAtPrice.amount, compareAtPrice.currencyCode, intl)}
        </span>
      )}
    </span>
  );
}

export type { PriceDisplayProps } from "./PriceDisplay.types";
