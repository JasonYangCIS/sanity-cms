"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Heart } from "lucide-react";
import { Button } from "@jasonyangcis/core-ui";
import { useWishlist } from "@/lib/wishlist/useWishlist";
import type { WishlistButtonProps } from "./WishlistButton.types";

export default function WishlistButton({ handle, className }: WishlistButtonProps) {
  const { isSaved, toggle, atCapacity } = useWishlist();
  const saved = isSaved(handle);
  const { t } = useI18n();
  const disabled = !saved && atCapacity;

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    toggle(handle);
  }

  return (
    <Button
      type="button"
      variant={saved ? "default" : "outline"}
      size="icon"
      disabled={disabled}
      aria-pressed={saved}
      aria-label={
        disabled
          ? t.product.wishlistFull
          : saved
            ? t.product.wishlistRemove
            : t.product.wishlistAdd
      }
      title={disabled ? t.product.wishlistFull : undefined}
      onClick={handleClick}
      className={className}
    >
      <Heart className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
    </Button>
  );
}

export type { WishlistButtonProps } from "./WishlistButton.types";
