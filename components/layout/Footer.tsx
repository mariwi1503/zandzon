"use client";

import { useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { Logo } from "@/components/ui/Logo";
import { A } from "@/components/shop/common";
import { PAYMENT_METHODS, PaymentBadge } from "@/components/shop/PaymentBadge";
import type { Country } from "@/lib/types";

export function Footer() {
  useStoreVersion();
  const { t, ui, lang } = useApp();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const country = api.getPrefs().country;

  const reset = async () => {
    const ok = await ui.confirm({ title: t("demo.resetConfirmTitle"), body: t("demo.resetConfirmBody"), confirmLabel: t("demo.resetConfirm"), danger: true });
    if (!ok) return;
    await api.resetDemo();
    window.location.hash = `#/${lang}`;
    ui.toast(t("demo.resetDone"), "success");
  };

  const colTitle = "mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold";
  const link = "text-sm text-linen/80 hover:text-linen hover:underline underline-offset-4";

  return (
    <footer className="mt-24 bg-forest text-linen">
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-8 xl:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo tone="linen" />
            <p className="mt-5 max-w-xs text-sm text-linen/70">{t("footer.tagline")}</p>
            <form
              className="mt-8 max-w-sm"
              onSubmit={(e) => {
                e.preventDefault();
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                  setError(t("checkout.invalidEmail"));
                  return;
                }
                api.subscribeNewsletter(email);
                setDone(true);
                setError("");
                ui.toast(t("footer.subscribed"), "success");
              }}
            >
              <p className={colTitle}>{t("footer.newsletter")}</p>
              <p className="mb-3 text-sm text-linen/70">{t("footer.newsletterText")}</p>
              {done ? (
                <p className="text-sm text-gold" role="status">{t("footer.subscribed")}</p>
              ) : (
                <>
                  <div className="flex">
                    <label htmlFor="nl-email" className="sr-only">{t("auth.email")}</label>
                    <input
                      id="nl-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t("auth.email")}
                      aria-invalid={!!error}
                      aria-describedby={error ? "nl-error" : undefined}
                      className="h-11 min-w-0 flex-1 border border-linen/30 bg-transparent px-3 text-sm text-linen placeholder:text-linen/50 focus:border-gold focus:outline-none"
                    />
                    <button className="btn btn-gold h-11 min-h-0">{t("footer.subscribe")}</button>
                  </div>
                  {error && <p id="nl-error" className="mt-2 text-xs text-gold">{error}</p>}
                </>
              )}
            </form>
          </div>
          <div>
            <p className={colTitle}>{t("footer.info")}</p>
            <ul className="space-y-2.5">
              <li><A to="/about" className={link}>{t("footer.about")}</A></li>
              <li><A to="/fibre-guide" className={link}>{t("footer.fibreGuide")}</A></li>
              <li><A to="/brands" className={link}>{t("footer.brands")}</A></li>
            </ul>
          </div>
          <div>
            <p className={colTitle}>{t("footer.service")}</p>
            <ul className="space-y-2.5">
              <li><A to="/faq" className={link}>{t("footer.faq")}</A></li>
              <li><A to="/shipping-returns" className={link}>{t("footer.shipping")}</A></li>
              <li><A to="/track" className={link}>{t("footer.track")}</A></li>
              <li><A to="/account" className={link}>{t("footer.account")}</A></li>
            </ul>
          </div>
          <div>
            <p className={colTitle}>{t("footer.legal")}</p>
            <ul className="space-y-2.5">
              <li><A to="/privacy" className={link}>{t("footer.privacy")}</A></li>
              <li><A to="/terms" className={link}>{t("footer.terms")}</A></li>
              <li><button onClick={() => ui.openCookieSettings()} className={link}>{t("footer.cookies")}</button></li>
            </ul>
            <div className="mt-8">
              <label htmlFor="country" className={colTitle + " block"}>{t("footer.country")}</label>
              <select
                id="country"
                value={country}
                onChange={(e) => api.setCountry(e.target.value as Country)}
                className="h-10 border border-linen/30 bg-forest px-3 text-sm text-linen focus:border-gold focus:outline-none"
              >
                <option value="NL">{t("address.NL")}</option>
                <option value="BE">{t("address.BE")}</option>
              </select>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-linen/15 pt-8">
          <p className={colTitle}>{t("footer.payment")}</p>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((m) => (
              <PaymentBadge key={m} method={m} />
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 text-xs text-linen/60 md:flex-row md:items-center md:justify-between">
          <p>{t("footer.rights")}</p>
          <button onClick={reset} className="self-start text-linen/60 underline underline-offset-4 hover:text-gold md:self-auto">
            {t("demo.reset")}
          </button>
        </div>
      </div>
    </footer>
  );
}
