"use client";

import { useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { A, Breadcrumbs, EmptyState, PageContainer, Qty } from "@/components/shop/common";
import { SummaryRows } from "@/components/shop/Summary";
import { BagIcon, CloseIcon, TruckIcon } from "@/components/ui/icons";

export function DiscountForm() {
  useStoreVersion();
  const { t, ui } = useApp();
  const cart = api.getCart();
  const totals = api.getCartTotals();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  if (cart.discountCode) {
    return (
      <div className="flex items-center justify-between bg-sage-100 px-3 py-2 text-sm">
        <span>
          {t("cart.codeApplied", { code: cart.discountCode })}
          {totals.discountError === "not_applicable" && <span className="block text-xs text-terracotta">{t("cart.codeNotApplicable")}</span>}
        </span>
        <button onClick={() => api.applyDiscountCode(null)} className="text-xs underline">{t("cart.codeRemove")}</button>
      </div>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!code.trim()) return;
        const err = api.applyDiscountCode(code);
        if (err === "invalid") setError(t("cart.codeInvalid"));
        else {
          setError(err === "not_applicable" ? t("cart.codeNotApplicable") : null);
          ui.toast(t("cart.codeApplied", { code: code.toUpperCase() }), "success");
          setCode("");
        }
      }}
    >
      <label htmlFor="discount" className="label">{t("cart.code")}</label>
      <div className="flex">
        <input id="discount" value={code} onChange={(e) => { setCode(e.target.value); setError(null); }} className="field min-h-11 uppercase" aria-invalid={!!error} aria-describedby="discount-msg" autoComplete="off" />
        <button className="btn btn-outline h-11 min-h-0 border-l-0">{t("cart.apply")}</button>
      </div>
      <p id="discount-msg" className={`mt-1.5 text-xs ${error ? "text-terracotta" : "text-muted"}`} aria-live="polite">{error ?? t("cart.codeHint")}</p>
    </form>
  );
}

export function CartPage() {
  useStoreVersion();
  const { t, tl, ui, href } = useApp();
  const catalog = api.getCatalog();
  const settings = api.getSettings();
  const country = api.getPrefs().country;
  const totals = api.getCartTotals();
  const lines = totals.groups.flatMap((g) => g.lines);
  const blocked = lines.some((l) => l.outOfStock || l.overStock);

  if (lines.length === 0) {
    return (
      <PageContainer className="pt-6">
        <EmptyState title={t("cart.empty")} text={t("cart.emptyText")} icon={<BagIcon size={26} />}>
          <A to="/women" className="btn btn-primary">{t("home.heroCtaWomen")}</A>
          <A to="/men" className="btn btn-outline">{t("home.heroCtaMen")}</A>
        </EmptyState>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="pt-6 md:pt-8">
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("cart.title") }]} />
      <h1 className="text-4xl md:text-5xl">{t("cart.title")}</h1>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted">
        <TruckIcon size={18} className="text-gold-700" />
        {totals.groups.length === 1 ? t("cart.parcelsNoteOne") : t("cart.parcelsNote", { count: totals.groups.length })}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
        <div className="space-y-6">
          {totals.groups.map((g, gi) => {
            const brand = catalog.brands.find((b) => b.id === g.brandId)!;
            const progress = Math.min(100, (g.subtotal / settings.shipping.freeThreshold) * 100);
            return (
              <section key={g.brandId} className="card" aria-labelledby={`parcel-${g.brandId}`}>
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-linen-300 px-4 py-3 md:px-5">
                  <h2 id={`parcel-${g.brandId}`} className="font-sans text-sm font-medium tracking-normal">
                    {t("cart.parcel", { n: gi + 1, total: totals.groups.length })} · {t("cart.shipsFrom", { brand: "" })}
                    <A to={`/b/${brand.slug}`} className="underline underline-offset-4">{brand.name}</A>
                  </h2>
                  <span className="text-sm">{g.shipping === 0 ? t("cart.free") : formatMoney(g.shipping)}</span>
                </header>
                <div className="border-b border-linen-300 px-4 py-3 md:px-5">
                  <p className="text-xs">
                    {g.freeShippingRemaining > 0
                      ? t("cart.freeShippingMore", { amount: formatMoney(g.freeShippingRemaining), brand: brand.name })
                      : t("cart.freeShippingReached", { brand: brand.name })}
                  </p>
                  <div className="mt-2 h-1 bg-linen-300" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
                    <div className={`h-full ${progress >= 100 ? "bg-sage" : "bg-gold"}`} style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <ul className="divide-y divide-linen-300">
                  {g.lines.map((l) => {
                    const sizes = l.product.variants.filter((v) => v.colour === l.variant.colour);
                    return (
                      <li key={l.variant.sku} className="flex gap-4 p-4 md:p-5">
                        <A to={`/p/${l.product.slug}`} className="shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={l.product.images[0]} alt={tl(l.product.name)} className="h-32 w-24 object-cover md:h-36 md:w-28" />
                        </A>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex justify-between gap-3">
                            <div>
                              <A to={`/p/${l.product.slug}`} className="font-medium hover:underline">{tl(l.product.name)}</A>
                              <p className="text-xs text-muted">{t("cart.colour")}: {tl(catalog.colours.find((c) => c.id === l.variant.colour)?.name)}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">{formatMoney(l.lineTotal)}</p>
                              {l.item.qty > 1 && <p className="text-xs text-muted">{l.item.qty} × {formatMoney(l.unitPrice)}</p>}
                              {l.discount > 0 && <p className="text-xs text-terracotta">{formatMoney(-l.discount)}</p>}
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-3">
                            <label className="flex items-center gap-2 text-xs">
                              <span className="text-muted">{t("cart.size")}</span>
                              <select value={l.variant.sku} onChange={(e) => api.changeCartVariant(l.variant.sku, e.target.value)} className="h-10 border border-linen-300 bg-linen-50 px-2 text-sm">
                                {sizes.map((v) => (
                                  <option key={v.sku} value={v.sku} disabled={v.stock <= 0 && v.sku !== l.variant.sku}>
                                    {v.size}{v.stock <= 0 ? ` (${t("card.soldOut")})` : ""}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <Qty value={l.item.qty} max={Math.max(1, l.available)} onChange={(v) => api.setCartQty(l.variant.sku, v)} labels={{ dec: t("cart.decrease"), inc: t("cart.increase"), qty: t("cart.quantity") }} />
                          </div>
                          {l.outOfStock ? (
                            <p className="mt-2 text-xs text-terracotta">{t("cart.soldOut")}</p>
                          ) : l.overStock || l.item.qty >= l.available ? (
                            <p className="mt-2 text-xs text-terracotta">{t("cart.maxStock", { count: l.available })}</p>
                          ) : null}
                          <div className="mt-auto flex gap-4 pt-3 text-xs">
                            <button className="underline underline-offset-4 hover:text-gold-700" onClick={() => { api.removeFromCart(l.variant.sku); ui.toast(t("cart.removed"), "success"); }}>
                              {t("cart.remove")}
                            </button>
                            <button
                              className="underline underline-offset-4 hover:text-gold-700"
                              onClick={() => {
                                if (!api.getWishlist().includes(l.product.id)) api.toggleWishlist(l.product.id);
                                api.removeFromCart(l.variant.sku);
                                ui.toast(t("wishlist.added"), "success");
                              }}
                            >
                              {t("cart.moveToWishlist")}
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-5 p-5">
            <h2 className="text-2xl">{t("cart.summary")}</h2>
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>{t("cart.shippingTo")}</span>
              <select value={country} onChange={(e) => api.setCountry(e.target.value as "NL" | "BE")} className="h-10 border border-linen-300 bg-linen-50 px-2 text-sm">
                <option value="NL">{t("address.NL")}</option>
                <option value="BE">{t("address.BE")}</option>
              </select>
            </label>
            <DiscountForm />
            <SummaryRows
              vatRate={settings.vatRate}
              n={{ subtotal: totals.subtotal, shipping: totals.shipping, discount: totals.discount, shippingDiscount: totals.shippingDiscount, total: totals.total, vat: totals.vat, parcels: totals.groups.length, discountCode: totals.discountCode?.code }}
            />
            {blocked && <p className="flex gap-2 text-xs text-terracotta"><CloseIcon size={14} /> {t("checkout.fixStock")}</p>}
            <a href={blocked ? undefined : href("/checkout")} aria-disabled={blocked} className={`btn btn-primary w-full ${blocked ? "pointer-events-none opacity-45" : ""}`}>
              {t("cart.checkout")}
            </a>
            <A to="/" className="block text-center text-sm underline underline-offset-4">{t("cart.continue")}</A>
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}
