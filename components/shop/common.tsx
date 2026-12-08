"use client";

import { useEffect, useRef, useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { isLowStock, isSoldOut } from "@/lib/filters";
import type { Product } from "@/lib/types";
import { ChevronLeft, ChevronRight, HeartIcon } from "@/components/ui/icons";

export function A({ to, query, children, ...rest }: { to: string; query?: Record<string, string> | URLSearchParams; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const { href } = useApp();
  return (
    <a href={href(to, query)} {...rest}>
      {children}
    </a>
  );
}

export function Price({ price, compareAt, className = "" }: { price: number; compareAt?: number | null; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={compareAt ? "text-terracotta" : ""}>{formatMoney(price)}</span>
      {compareAt ? <s className="text-muted text-[0.9em]">{formatMoney(compareAt)}</s> : null}
    </span>
  );
}

export function primaryFibreLabel(p: Product, fibreName: (id: string) => string): string {
  const sorted = [...p.fibres].sort((a, b) => b.percentage - a.percentage);
  return sorted.map((f) => `${f.percentage}% ${fibreName(f.fibreId).toLowerCase()}`).join(" · ");
}

export function useFibreName() {
  const { tl } = useApp();
  const catalog = api.getCatalog();
  return (id: string) => tl(catalog.fibres.find((f) => f.id === id)?.name);
}

export function WishlistButton({ product, className = "" }: { product: Product; className?: string }) {
  useStoreVersion();
  const { t, tl, ui } = useApp();
  const saved = api.getWishlist().includes(product.id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = api.toggleWishlist(product.id);
        ui.toast(added ? t("wishlist.added") : t("wishlist.removed"), "success");
      }}
      aria-pressed={saved}
      aria-label={saved ? t("card.unsave", { name: tl(product.name) }) : t("card.save", { name: tl(product.name) })}
      className={`grid h-10 w-10 place-items-center rounded-full bg-linen-50/90 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-linen-50 ${saved ? "text-terracotta" : "text-forest"} ${className}`}
    >
      <HeartIcon filled={saved} size={19} />
    </button>
  );
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { t, tl, href } = useApp();
  const catalog = api.getCatalog();
  const brand = catalog.brands.find((b) => b.id === product.brandId);
  const fibreName = useFibreName();
  const soldOut = isSoldOut(product);
  const low = isLowStock(product);
  const colours = Array.from(new Set(product.variants.map((v) => v.colour)))
    .map((id) => catalog.colours.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => !!c);
  return (
    <article className="group relative">
      <a href={href(`/p/${product.slug}`)} className="block focus-visible:outline-offset-4">
        <div className="relative aspect-[4/5] overflow-hidden bg-linen-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.images[0]}
            alt={`${tl(product.name)} · ${brand?.name ?? ""}`}
            loading={priority ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${product.images[1] ? "group-hover:opacity-0" : ""} ${soldOut ? "opacity-60" : ""}`}
          />
          {product.images[1] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.images[1]} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          )}
          <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
            {soldOut ? (
              <span className="bg-forest px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-linen">{t("card.soldOut")}</span>
            ) : (
              <>
                {product.isNew && <span className="bg-linen-50 px-2 py-1 text-[11px] font-medium uppercase tracking-wider">{t("card.new")}</span>}
                {low && <span className="bg-terracotta-100 px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-terracotta">{t("card.lowStock")}</span>}
                {product.compareAtPrice && <span className="bg-terracotta px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-linen">−{Math.round((1 - product.price / product.compareAtPrice) * 100)}%</span>}
              </>
            )}
          </div>
        </div>
        <div className="mt-3 space-y-0.5 pr-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{brand?.name}</p>
          <h3 className="font-sans text-[15px] font-normal leading-snug tracking-normal">{tl(product.name)}</h3>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <Price price={product.price} compareAt={product.compareAtPrice} className="text-[15px] font-medium" />
            {colours.length > 1 && (
              <span className="flex shrink-0 items-center gap-1" aria-label={t("card.colours", { count: colours.length })}>
                {colours.slice(0, 4).map((c) => (
                  <span key={c.id} className="h-2.5 w-2.5 rounded-full border border-forest/20" style={{ backgroundColor: c.hex }} title={tl(c.name)} />
                ))}
                {colours.length > 4 && <span className="text-[10px] text-muted">+{colours.length - 4}</span>}
              </span>
            )}
          </div>
          <p className="pt-1 text-xs text-gold-700">{primaryFibreLabel(product, fibreName)}</p>
        </div>
      </a>
      <WishlistButton product={product} className="absolute right-2 top-2" />
    </article>
  );
}

export function ProductGrid({ products, columns = "default" }: { products: Product[]; columns?: "default" | "four" }) {
  return (
    <div className={`grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 ${columns === "four" ? "md:grid-cols-3 lg:grid-cols-4" : "md:grid-cols-3 xl:grid-cols-4"}`}>
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/5]" />
          <div className="skeleton mt-3 h-3 w-1/3" />
          <div className="skeleton mt-2 h-4 w-3/4" />
          <div className="skeleton mt-2 h-4 w-1/4" />
        </div>
      ))}
    </div>
  );
}

export function Carousel({ products, label }: { products: Product[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { t } = useApp();
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => scroll(-1)}
        className="absolute left-2 top-[38%] z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center border border-linen-300 bg-linen-50/90 shadow-sm backdrop-blur transition hover:border-forest hover:bg-linen-50 md:grid"
        aria-label={`${t("home.prev")}: ${label}`}
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        className="absolute right-2 top-[38%] z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center border border-linen-300 bg-linen-50/90 shadow-sm backdrop-blur transition hover:border-forest hover:bg-linen-50 md:grid"
        aria-label={`${t("home.next")}: ${label}`}
      >
        <ChevronRight />
      </button>
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto md:gap-5" role="list" aria-label={label}>
        {products.map((p) => (
          <div key={p.id} role="listitem" className="w-[44%] shrink-0 snap-start md:w-[31%] lg:w-[23.5%]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SectionHeader({ eyebrow, title, text, action }: { eyebrow?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-3xl md:text-[2.6rem] md:leading-[1.1]">{title}</h2>
        {text && <p className="mt-2 text-muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, text, children, icon }: { title: string; text?: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center md:py-24">
      {icon && <div className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-linen-200 text-gold-700">{icon}</div>}
      <h2 className="text-3xl">{title}</h2>
      {text && <p className="mt-2 text-muted">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.to ? (
              <A to={it.to} className="hover:text-forest hover:underline">
                {it.label}
              </A>
            ) : (
              <span aria-current="page" className="text-forest">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Simulated 300–600 ms data loading (F-GEN-05). Re-runs when key changes. */
export function useSimulatedLoading(key: string): boolean {
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  useEffect(() => {
    const id = setTimeout(() => setLoadedKey(key), 300 + Math.random() * 300);
    return () => clearTimeout(id);
  }, [key]);
  return loadedKey !== key;
}

export function PageContainer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-4 md:px-8 xl:px-12 ${className}`}>{children}</div>;
}

export function Qty({ value, max, onChange, labels }: { value: number; max: number; onChange: (v: number) => void; labels: { dec: string; inc: string; qty: string } }) {
  return (
    <div className="inline-flex h-10 items-center border border-linen-300 bg-linen-50" role="group" aria-label={labels.qty}>
      <button type="button" className="grid h-full w-9 place-items-center disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={labels.dec}>
        −
      </button>
      <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className="grid h-full w-9 place-items-center disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={labels.inc}>
        +
      </button>
    </div>
  );
}

/** Current time, refreshed every 15 s (keeps render pure). */
export function useNow(intervalMs = 15_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
