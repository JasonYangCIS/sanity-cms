import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import LocaleLink from "@/components/i18n/LocaleLink";
import styles from "./Footer.module.scss";

export default async function Footer({ locale }: { locale: Locale }) {
  "use cache";
  const t = getDictionary(locale);
  return (
    <footer className={`relative z-10 mt-20 w-full ${styles.footer}`}>
      <div aria-hidden="true" className={styles.dividerGlow} />

      <div className={`mx-auto max-w-7xl px-4 py-10 md:px-14 ${styles.shell}`}>
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div className="flex flex-col gap-3">
            <span className={`t-display ${styles.brandTitle}`}>BUILDER SHOP</span>
            <p className={styles.brandText}>
              {t.footer.poweredBy}<br />
              <span className={styles.brandAccent}>Sanity</span> +{" "}
              <span className={styles.brandAccent}>Shopify</span>
            </p>
          </div>

          {/* Nav */}
          <div className="flex flex-col gap-2">
            <span className={`t-eyebrow ${styles.eyebrow}`}>{t.footer.navigate}</span>
            {[
              { href: "/collections/all", label: t.nav.catalogue },
              { href: "/blog",            label: t.nav.blog },
              { href: "/account",         label: t.nav.account },
              { href: "/cart",            label: t.nav.cart },
            ].map((link) => (
              <LocaleLink key={link.href} href={link.href} className={styles.navLink}>
                {link.label}
              </LocaleLink>
            ))}
          </div>

          {/* System status */}
          <div className="flex flex-col gap-3">
            <span className="t-eyebrow">{t.footer.status}</span>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className={styles.statusDot} />
              <span className={styles.statusLabel}>{t.footer.operational}</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className={`mt-8 flex flex-col items-start justify-between gap-2 pt-6 md:flex-row md:items-center ${styles.bottomBar}`}>
          <p className={`t-mono ${styles.bottomText}`}>
            © {new Date().getFullYear()} BUILDER SHOP — XENOSPHERE DESIGN SYSTEM
          </p>
          <p className={`t-mono ${styles.bottomTextRight}`}>⌁ VOL. 01</p>
        </div>
      </div>
    </footer>
  );
}
