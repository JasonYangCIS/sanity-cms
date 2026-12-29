"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { useEffect, useRef } from "react";
import useSWR from "swr";
import ProductCard from "@/components/shopify/ProductCard/ProductCard";
import type { SelectedProductResult } from "@/lib/shopify/types";
import type { ProductGridSelectedProps } from "./ProductGridSelected.types";
import { extractSelectedHandles, selectedProductsKey } from "./ProductGridSelected.shared";
import styles from "./ProductGridSelected.module.scss";

const fetcher = async (url: string): Promise<{ results: SelectedProductResult[] }> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to load products");
  return (await res.json()) as { results: SelectedProductResult[] };
};

export default function ProductGridSelectedClient({
  handles,
  heading,
}: ProductGridSelectedProps) {
  const rawHandles = extractSelectedHandles(handles);
  const { t, locale } = useI18n();
  const key = selectedProductsKey(rawHandles, locale);

  // The server provides an SWR fallback, so the client only fetches when the key changes.
  const listRef = useRef<HTMLUListElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, error } = useSWR(
    key,
    fetcher,
    { revalidateIfStale: false, revalidateOnFocus: false, revalidateOnReconnect: false },
  );

  const results = data?.results ?? [];
  const found = results.filter((r) => r.product !== null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          list.classList.add(styles.visible);
          headingRef.current?.classList.add(styles.visible);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, [data]);

  return (
    <section className="flex flex-col gap-6">
      {heading && (
        <div ref={headingRef} className={`flex items-center gap-4 ${styles.headingWrap}`}>
          <h2 className={`t-display ${styles.heading}`}>{heading}</h2>
          <div className={styles.headingRule} />
          {!isLoading && !error && (
            <span className="t-eyebrow">
              {t.grid.count(found.length)}
            </span>
          )}
        </div>
      )}

      {isLoading && (
        <p className={`t-mono ${styles.scanText}`}>{t.common.scanning}</p>
      )}

      {!isLoading && error && (
        <p className={`t-mono ${styles.scanText}`}>{t.grid.failed}</p>
      )}

      {!isLoading && !error && rawHandles.length === 0 && (
        <p className={`t-mono ${styles.scanText}`}>{t.grid.noneSelected}</p>
      )}

      {!isLoading && !error && rawHandles.length > 0 && results.length > 0 && (
        <ul
          ref={listRef}
          className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${styles.gridList}`}
        >
          {results.map(({ handle, product, fetchError }, i) =>
            product ? (
              <li
                key={`${handle}-${i}`}
                className={styles.gridItem}
                style={{ "--delay": `${i * 70}ms` } as React.CSSProperties}
              >
                <ProductCard product={product} />
              </li>
            ) : (
              <li
                key={`${handle}-${i}`}
                className={`${styles.gridItem} ${styles.notFoundSlot}`}
                style={{ "--delay": `${i * 70}ms` } as React.CSSProperties}
              >
                <span className={`t-mono ${styles.notFoundLabel}`}>
                  {fetchError ? t.grid.unavailable(handle) : t.grid.missing(handle)}
                </span>
              </li>
            )
          )}
        </ul>
      )}
    </section>
  );
}
