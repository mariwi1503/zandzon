"use client";

import { useState } from "react";
import { useApp, useStoreVersion, type ConfirmRequest, type Toast } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { Drawer, Modal } from "@/components/ui/Overlay";
import { A } from "@/components/shop/common";
import { CheckIcon, CloseIcon, AlertIcon } from "@/components/ui/icons";

export function Toasts({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[90] flex flex-col items-center gap-2 md:inset-x-auto md:bottom-6 md:right-6 md:items-end" aria-live="polite" role="status">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex w-full max-w-sm items-center gap-3 bg-forest px-4 py-3 text-sm text-linen shadow-xl animate-fade-in">
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${t.kind === "error" ? "bg-terracotta" : "bg-gold text-forest"}`}>
            {t.kind === "error" ? <AlertIcon size={14} /> : <CheckIcon size={14} />}
          </span>
          <span className="flex-1">{t.message}</span>
          {t.action && (
            <a href={t.action.href} className="shrink-0 font-medium text-gold underline underline-offset-4">
              {t.action.label}
            </a>
          )}
          <button onClick={() => dismiss(t.id)} className="shrink-0 opacity-70 hover:opacity-100" aria-label="Close">
            <CloseIcon size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function ConfirmDialog({ req, close }: { req: ConfirmRequest | null; close: (ok: boolean) => void }) {
  const { t } = useApp();
  return (
    <Modal open={!!req} onClose={() => close(false)} title={req?.title ?? ""} size="sm">
      <p className="text-muted">{req?.body}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn btn-outline" onClick={() => close(false)}>{t("common.cancel")}</button>
        <button className={`btn ${req?.danger ? "bg-terracotta text-linen hover:opacity-90" : "btn-primary"}`} onClick={() => close(true)} data-autofocus>
          {req?.confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function MiniCart({ open, onClose }: { open: boolean; onClose: () => void }) {
  useStoreVersion();
  const { t, tl, href } = useApp();
  const totals = api.getCartTotals();
  const lines = totals.lines;
  const catalog = api.getCatalog();
  const colourName = (id: string) => tl(catalog.colours.find((c) => c.id === id)?.name);
  const lastSku = api.getCart().items.at(-1)?.sku;
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={t("cart.title")}
      closeLabel={t("cart.close")}
      footer={
        lines.length > 0 ? (
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>{t("cart.subtotal")}</span>
              <span>{formatMoney(totals.subtotal)}</span>
            </div>
            <p className="text-xs text-muted">{t("cart.oneBoxNote")}</p>
            <a href={href("/checkout")} onClick={onClose} className="btn btn-primary w-full">{t("cart.checkout")}</a>
            <a href={href("/cart")} onClick={onClose} className="btn btn-outline w-full">{t("cart.viewBag")}</a>
          </div>
        ) : undefined
      }
    >
      {lines.length === 0 ? (
        <div className="px-5 py-16 text-center">
          <p className="font-serif text-2xl">{t("cart.empty")}</p>
          <p className="mt-2 text-sm text-muted">{t("cart.emptyText")}</p>
          <a href={href("/")} onClick={onClose} className="btn btn-primary mt-6">{t("cart.continue")}</a>
        </div>
      ) : (
        <ul className="divide-y divide-linen-300 px-5">
          {lines.map((l) => {
            const brand = catalog.brands.find((b) => b.id === l.product.brandId);
            return (
              <li key={l.variant.sku} className={`flex gap-3 py-4 ${l.variant.sku === lastSku ? "animate-fade-in" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.product.images[0]} alt="" className="h-24 w-20 shrink-0 object-cover" />
                <div className="min-w-0 flex-1 text-sm">
                  {brand && <p className="text-[11px] uppercase tracking-wider text-muted">{brand.name}</p>}
                  <A to={`/p/${l.product.slug}`} onClick={onClose} className="font-medium hover:underline">{tl(l.product.name)}</A>
                  <p className="text-xs text-muted">
                    {colourName(l.variant.colour)} · {l.variant.size} · × {l.item.qty}
                  </p>
                  <p className="mt-1">{formatMoney(l.lineTotal)}</p>
                </div>
                <button onClick={() => api.removeFromCart(l.variant.sku)} className="self-start p-1 text-muted hover:text-forest" aria-label={`${t("cart.remove")}: ${tl(l.product.name)}`}>
                  <CloseIcon size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Drawer>
  );
}

export function CookieBanner({ forceOpen, onCloseSettings }: { forceOpen: boolean; onCloseSettings: () => void }) {
  useStoreVersion();
  const { t, ui } = useApp();
  const consent = api.getPrefs().cookieConsent;
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(consent?.analytics ?? false);
  const [marketing, setMarketing] = useState(consent?.marketing ?? false);
  const save = (a: boolean, m: boolean) => {
    api.setPrefs({ cookieConsent: { necessary: true, analytics: a, marketing: m, at: new Date().toISOString() } });
    setSettings(false);
    onCloseSettings();
    ui.toast(t("cookie.saved"), "success");
  };
  const showSettings = settings || forceOpen;
  return (
    <>
      {!consent && !showSettings && (
        <div
          className="fixed inset-x-0 bottom-0 z-[60] max-h-[85dvh] overflow-y-auto overscroll-contain border-t border-linen-300 bg-linen-50 shadow-[0_-8px_30px_rgba(31,42,36,0.12)] animate-slide-up"
          role="region"
          aria-label={t("cookie.title")}
        >
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:flex-row md:items-center md:justify-between md:gap-8 md:px-8 md:py-5 xl:px-12">
            <div className="min-w-0 flex-1">
              <p className="font-serif text-lg text-balance md:text-xl">{t("cookie.title")}</p>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted text-pretty">{t("cookie.text")}</p>
            </div>
            <div className="flex flex-col gap-2 md:shrink-0 md:flex-row md:flex-wrap md:items-center">
              <button className="btn btn-ghost min-h-11 w-full underline underline-offset-4 md:w-auto" onClick={() => setSettings(true)}>
                {t("cookie.settings")}
              </button>
              <button className="btn btn-outline w-full md:w-auto" onClick={() => save(false, false)}>
                {t("cookie.reject")}
              </button>
              <button className="btn btn-primary w-full md:w-auto" onClick={() => save(true, true)}>
                {t("cookie.accept")}
              </button>
            </div>
          </div>
        </div>
      )}
      <Modal open={showSettings} onClose={() => { setSettings(false); onCloseSettings(); }} title={t("cookie.settings")} size="sm">
        <div className="space-y-4">
          {[
            { key: "necessary", value: true, set: () => {}, disabled: true },
            { key: "analytics", value: analytics, set: setAnalytics, disabled: false },
            { key: "marketing", value: marketing, set: setMarketing, disabled: false },
          ].map((o) => (
            <label key={o.key} className="flex cursor-pointer items-start gap-3 py-1">
              <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-forest" checked={o.value} disabled={o.disabled} onChange={(e) => o.set(e.target.checked)} />
              <span className="min-w-0">
                <span className="block font-medium">{t(`cookie.${o.key}`)}</span>
                <span className="block text-sm leading-relaxed text-muted text-pretty">{t(`cookie.${o.key}Text`)}</span>
              </span>
            </label>
          ))}
          <div className="flex flex-col gap-2 pt-2 md:flex-row md:justify-end">
            <button className="btn btn-outline w-full md:w-auto" onClick={() => save(false, false)}>{t("cookie.reject")}</button>
            <button className="btn btn-primary w-full md:w-auto" onClick={() => save(analytics, marketing)}>{t("cookie.save")}</button>
          </div>
        </div>
      </Modal>
    </>
  );
}
