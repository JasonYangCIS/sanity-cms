"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Button } from "@jasonyangcis/core-ui";
import { useCart } from "@/lib/cart/useCart";

export default function CheckoutButton({ label }: { label?: string | null }) {
  const { cart } = useCart();
  const { t } = useI18n();
  const disabled = !cart || !cart.checkoutUrl || cart.totalQuantity === 0;
  return (
    <Button
      disabled={disabled}
      onClick={() => {
        if (cart?.checkoutUrl) window.location.href = cart.checkoutUrl;
      }}
      className="w-full"
      size="lg"
    >
      {label ?? t.cart.checkout}
    </Button>
  );
}
