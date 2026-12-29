"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import LocaleLink from "@/components/i18n/LocaleLink";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/wishlist/useWishlist";
import styles from "./WishlistLink.module.scss";

export default function WishlistLink() {
  const { handles } = useWishlist();
  const count = handles.length;
  const { t } = useI18n();

  return (
    <LocaleLink
      href="/wishlist"
      aria-label={t.nav.wishlistLabel(count)}
      data-has-items={count > 0 ? "true" : "false"}
      className={styles.trigger}
    >
      <Heart className="h-4 w-4" aria-hidden="true" />
      {count > 0 && <span className={`t-mono ${styles.count}`}>{count}</span>}
    </LocaleLink>
  );
}
