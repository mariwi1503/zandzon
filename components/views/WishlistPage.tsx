"use client";

import { useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import type { Product } from "@/lib/types";
import { A, Breadcrumbs, EmptyState, PageContainer, Price, primaryFibreLabel, useFibreName } from "@/components/shop/common";
import { Modal } from "@/components/ui/Overlay";
import { HeartIcon } from "@/components/ui/icons";
import { isSoldOut } from "@/lib/filters";

export function WishlistPage() {
  useStoreVersion();
  const { t, tl, ui } = useApp();
  const catalog = api.getCatalog();
  const user = api.currentUser();
  const items = api.getWishlist().map((id) => catalog.products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const [picking, setPicking] = useState<Product | null>(null);
  const [colour, setColour] = useState("");
  const fibreName = useFibreName();

  const startMove = (p: Product) => {
    setPicking(p);
    setColour(p.colours.find((c) => p.variants.some((v) => v.colour === c && v.stock > 0)) ?? p.colours[0]);
  };
  const move = (p: Product, sku: string) => {
    const res = api.addToCart(p.id, sku);
    if (res.ok) {
      api.toggleWishlist(p.id);
      setPicking(null);
      ui.toast(t("cart.added"), "success");
      ui.openMiniCart();
    } else ui.toast(t("pdp.soldOut"), "error");
  };

  return (
    <PageContainer className="pt-6 md:pt-8">
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("wishlist.title") }]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl md:text-5xl">{t("wishlist.title")}</h1>
        {items.length > 0 && <p className="text-sm text-muted">{t("wishlist.count", { count: items.length })}</p>}
      </div>
      {!user && items.length > 0 && (
        <p className="mt-4 bg-linen-200 px-4 py-3 text-sm">
          {t("wishlist.guestNote")} <A to="/login" className="link">{t("nav.login")}</A>
        </p>
      )}
      {items.length === 0 ? (
        <EmptyState title={t("wishlist.empty")} text={t("wishlist.emptyText")} icon={<HeartIcon size={26} />}>
          <A to="/women" className="btn btn-primary">{t("home.heroCtaWomen")}</A>
          <A to="/men" className="btn btn-outline">{t("home.heroCtaMen")}</A>
        </EmptyState>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
          {items.map((p) => {
            const brand = catalog.brands.find((b) => b.id === p.brandId);
            const soldOut = isSoldOut(p);
            return (
              <li key={p.id} className="flex flex-col">
                <A to={`/p/${p.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-linen-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images[0]} alt={tl(p.name)} className={`h-full w-full object-cover ${soldOut ? "opacity-60" : ""}`} loading="lazy" />
                    {soldOut && <span className="absolute left-2 top-2 bg-forest px-2 py-1 text-[11px] uppercase tracking-wider text-linen">{t("card.soldOut")}</span>}
                  </div>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{brand?.name}</p>
                  <p className="text-[15px] group-hover:underline">{tl(p.name)}</p>
                </A>
                <Price price={p.price} compareAt={p.compareAtPrice} className="text-[15px] font-medium" />
                <p className="text-xs text-gold-700">{primaryFibreLabel(p, fibreName)}</p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button className="btn btn-primary h-10 min-h-0 flex-1 px-3 text-xs" disabled={soldOut} onClick={() => startMove(p)}>
                    {soldOut ? t("card.soldOut") : t("wishlist.moveToBag")}
                  </button>
                  <button className="btn btn-outline h-10 min-h-0 px-3 text-xs" onClick={() => { api.toggleWishlist(p.id); ui.toast(t("wishlist.removed"), "success"); }}>
                    {t("wishlist.remove")}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Modal open={!!picking} onClose={() => setPicking(null)} title={t("wishlist.chooseSize")} size="sm">
        {picking && (
          <div>
            <p className="font-medium">{tl(picking.name)}</p>
            <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label={t("pdp.colour")}>
              {picking.colours.map((c) => {
                const col = catalog.colours.find((x) => x.id === c)!;
                return (
                  <button key={c} role="radio" aria-checked={c === colour} aria-label={tl(col.name)} onClick={() => setColour(c)} className={`h-9 w-9 rounded-full border-2 p-0.5 ${c === colour ? "border-forest" : "border-transparent"}`}>
                    <span className="block h-full w-full rounded-full border border-forest/15" style={{ background: col.hex }} />
                  </button>
                );
              })}
            </div>
            <p className="mb-2 mt-5 text-sm font-medium">{t("pdp.size")}</p>
            <div className="flex flex-wrap gap-2">
              {picking.variants.filter((v) => v.colour === colour).map((v) => (
                <button key={v.sku} disabled={v.stock <= 0} onClick={() => move(picking, v.sku)} className="h-11 min-w-14 border border-linen-300 bg-linen-50 px-3 text-sm hover:border-forest disabled:text-muted/50 disabled:line-through" aria-label={v.stock <= 0 ? t("pdp.outOfStock", { size: v.size }) : v.size}>
                  {v.size}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
}
