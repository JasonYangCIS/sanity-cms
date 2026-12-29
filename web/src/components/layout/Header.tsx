import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import LocaleLink from "@/components/i18n/LocaleLink";
import { Suspense } from "react";
import CartDrawer from "@/components/shopify/CartDrawer/CartDrawer";
import AccountMenu from "@/components/layout/AccountMenu/AccountMenu";
import MobileMenu from "@/components/layout/MobileMenu/MobileMenu";
import WishlistLink from "@/components/layout/WishlistLink/WishlistLink";
import styles from "./Header.module.scss";

export default function Header({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const ticker = [
    { accent: t.ticker.live, text: t.ticker.shipping },
    { accent: "◈", text: t.ticker.terrain },
    { accent: "◈", text: t.ticker.drop },
    { accent: "◈", text: t.ticker.checkout },
  ];
  const navLinks = [
    { href: "/collections/all", label: t.nav.catalogue, num: "01" },
    { href: "/blog", label: t.nav.blog, num: "02" },
    { href: "/design-system", label: t.nav.designCodex, num: "03" },
    { href: "/account", label: t.nav.account, num: "04" },
  ];
  return (
    <header className={`sticky top-0 z-40 w-full ${styles.header}`}>
      {/* Nav bar */}
      <div className={`mx-auto grid max-w-7xl items-center px-4 md:px-14 ${styles.navGrid}`}>
        {/* Brand */}
        <LocaleLink href="/" aria-label={t.nav.brandHome} className={`flex items-center gap-3 no-underline ${styles.brandLink}`}>
          <CrystalIcon />
          <div className="flex flex-col">
            <span className={`t-display ${styles.brandTitle}`}>BUILDER SHOP</span>
            <span className={`t-mono hidden sm:block ${styles.brandSub}`}>
              ∇ POWERED BY XENOSPHERE
            </span>
          </div>
        </LocaleLink>

        {/* Desktop primary nav */}
        <nav aria-label={t.nav.primary} className="hidden justify-center gap-1 md:flex">
          {navLinks.map((link) => (
            <LocaleLink key={link.href} href={link.href} className={styles.navLink}>
              <span className={styles.navLinkNum}>{link.num}</span>
              <span>{link.label}</span>
            </LocaleLink>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-1 justify-self-end">
          <Suspense fallback={null}>
            <LanguageSwitcher />
          </Suspense>
          <AccountMenu />
          <WishlistLink />
          <CartDrawer />
          {/* usePathname needs a boundary on routes with unknown params. */}
          <Suspense fallback={null}>
            <MobileMenu />
          </Suspense>
        </div>
      </div>

      {/* Ticker — desktop only */}
      <div className={`hidden md:block ${styles.ticker}`} aria-hidden="true">
        <div className={styles.tickerTrack}>
          {[...ticker, ...ticker].map(({ accent, text }, i) => (
            <span key={i} className={styles.tickerItem}>
              <span className={styles.tickerAccent}>{accent}</span>
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}

function CrystalIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      width="20"
      height="20"
      fill="none"
      stroke="var(--cyan-3)"
      strokeWidth="1.4"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M16 2 L26 11 L22 28 L10 28 L6 11 Z" />
      <path d="M16 2 L16 28 M6 11 L26 11 M10 28 L22 11 M22 28 L10 11" />
    </svg>
  );
}
