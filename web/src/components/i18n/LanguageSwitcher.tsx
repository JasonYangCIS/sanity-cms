"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import { LOCALES, LOCALE_NAMES, localePath, stripLocale } from "@/i18n/config";
import { useI18n } from "./LocaleProvider";
import styles from "./LanguageSwitcher.module.scss";

export default function LanguageSwitcher() {
  const { locale, t } = useI18n();
  // The server renders the rewritten path (/en/...), the browser shows it without.
  const path = stripLocale(usePathname());
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      const escaped = event instanceof KeyboardEvent && event.key === "Escape";
      const outside = event.type === "pointerdown" && !root.current?.contains(event.target as Node);
      if (escaped || outside) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [open]);

  return (
    <div ref={root} className={styles.root}>
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-label={`${t.common.language}: ${LOCALE_NAMES[locale]}`}
        onClick={() => setOpen((value) => !value)}
      >
        <Globe className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && (
        <ul className={styles.menu}>
          {LOCALES.map((option) => (
            <li key={option}>
              {/* A full load, so the document language and cached data change with it. */}
              <a
                href={localePath(option, path)}
                hrefLang={option}
                lang={option}
                aria-current={option === locale ? "true" : undefined}
                className={styles.option}
              >
                {LOCALE_NAMES[option]}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
