"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Badge } from "@jasonyangcis/core-ui";
import { getStockState } from "@/lib/shopify/inventory";
import type { InventoryBadgeProps } from "./InventoryBadge.types";

export default function InventoryBadge({
  availableForSale,
  quantityAvailable,
  lowStockThreshold = 5,
}: InventoryBadgeProps) {
  const { t } = useI18n();
  const state = getStockState({ availableForSale, quantityAvailable }, lowStockThreshold);
  if (state.outOfStock) return <Badge variant="destructive">{t.product.depleted}</Badge>;
  if (state.lowStock) return <Badge variant="secondary">{t.product.onlyLeft(state.quantityAvailable ?? 0)}</Badge>;
  return <Badge variant="default">{t.product.inStock}</Badge>;
}

export type { InventoryBadgeProps } from "./InventoryBadge.types";
