"use client";

import { useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { estimatedDelivery } from "@/lib/orders";
import { formatDate, formatMoney } from "@/lib/format";
import type { Address, PaymentMethod } from "@/lib/types";
import { A, EmptyState, PageContainer, useNow } from "@/components/shop/common";
import { AddressFields, AddressText, EMPTY_ADDRESS, useAddressForm } from "@/components/shop/AddressForm";
import { SummaryRows } from "@/components/shop/Summary";
import { PaymentBadge } from "@/components/shop/PaymentBadge";
import { DiscountForm } from "./CartPage";
import { AlertIcon, BagIcon, CheckIcon, TruckIcon } from "@/components/ui/icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Step({ n, title, active, done, onEdit, children, summary }: { n: number; title: string; active: boolean; done: boolean; onEdit: () => void; children: React.ReactNode; summary?: React.ReactNode }) {
  const { t } = useApp();
  return (
    <section className={`card ${active ? "" : "opacity-95"}`} aria-labelledby={`step-${n}`}>
      <header className="flex items-center justify-between gap-3 px-5 py-4">
        <h2 id={`step-${n}`} className="flex items-center gap-3 text-2xl">
          <span className={`grid h-7 w-7 place-items-center rounded-full font-sans text-xs font-semibold ${done ? "bg-sage text-linen" : active ? "bg-forest text-linen" : "bg-linen-300 text-muted"}`}>
            {done ? <CheckIcon size={14} /> : n}
          </span>
          {title}
        </h2>
        {done && !active && (
          <button onClick={onEdit} className="text-sm underline underline-offset-4">{t("checkout.edit")}</button>
        )}
      </header>
      {active ? <div className="border-t border-linen-300 px-5 py-5">{children}</div> : done && summary ? <div className="px-5 pb-4 pl-[60px] text-sm text-muted">{summary}</div> : null}
    </section>
  );
}

export function CheckoutPage() {
  useStoreVersion();
  const { t, tl, route, navigate } = useApp();
  const user = api.currentUser();
  const draft = api.getCheckoutDraft();
  const catalog = api.getCatalog();
  const settings = api.getSettings();
  const payment = route.query.get("payment");

  const defaultAddr = user?.addresses.find((a) => a.isDefault) ?? user?.addresses[0];
  const [step, setStep] = useState(draft ? 4 : 1);
  const [email, setEmail] = useState(draft?.email ?? user?.email ?? "");
  const [emailError, setEmailError] = useState("");
  const [savedId, setSavedId] = useState<string | "new">(draft ? (user?.addresses.find((a) => a.id === draft.address.id)?.id ?? "new") : (defaultAddr?.id ?? "new"));
  const form = useAddressForm(draft?.address && !user?.addresses.some((a) => a.id === draft.address.id) ? draft.address : { ...EMPTY_ADDRESS, name: user ? `${user.firstName} ${user.lastName}` : "", country: api.getPrefs().country });
  const [chosenMethod, setMethod] = useState<PaymentMethod>(draft?.paymentMethod ?? "ideal");
  const now = useNow();
  const [terms, setTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [saveAddr, setSaveAddr] = useState(true);
  const [stockError, setStockError] = useState(false);

  const address: Address = savedId !== "new" && user ? (user.addresses.find((a) => a.id === savedId) ?? form.value) : form.value;
  const totals = api.getCartTotals(address.country);

  // Bancontact is only offered for Belgian addresses.
  const method: PaymentMethod = address.country !== "BE" && chosenMethod === "bancontact" ? "ideal" : chosenMethod;

  if (totals.groups.length === 0) {
    return (
      <PageContainer>
        <EmptyState title={t("cart.empty")} text={t("checkout.emptyBag")} icon={<BagIcon size={26} />}>
          <A to="/" className="btn btn-primary">{t("cart.continue")}</A>
        </EmptyState>
      </PageContainer>
    );
  }

  const submitContact = (e: React.FormEvent) => {
    e.preventDefault();
    let ok = true;
    if (!user) {
      if (!EMAIL_RE.test(email.trim())) {
        setEmailError(email.trim() ? t("checkout.invalidEmail") : t("checkout.required"));
        ok = false;
      } else setEmailError("");
    }
    if (savedId === "new" && !form.validate()) ok = false;
    if (ok) setStep(2);
  };

  const methods: { id: PaymentMethod; text: string }[] = [
    { id: "ideal", text: t("checkout.idealText") },
    ...(address.country === "BE" ? [{ id: "bancontact" as PaymentMethod, text: t("checkout.bancontactText") }] : []),
    { id: "card", text: t("checkout.cardText") },
    { id: "paypal", text: t("checkout.paypalText") },
    { id: "klarna", text: t("checkout.klarnaText") },
  ];

  const placeOrder = () => {
    if (!terms) {
      setTermsError(true);
      return;
    }
    if (totals.groups.some((g) => g.lines.some((l) => l.overStock || l.outOfStock))) {
      setStockError(true);
      return;
    }
    api.saveCheckoutDraft({ email: user?.email ?? email.trim(), address: { ...address, id: savedId === "new" ? "" : address.id }, paymentMethod: method, saveAddress: savedId === "new" && saveAddr });
    navigate("/pay");
  };

  return (
    <PageContainer className="pt-6 md:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl md:text-5xl">{t("checkout.title")}</h1>
        <A to="/cart" className="text-sm underline underline-offset-4">← {t("cart.title")}</A>
      </div>

      {(payment === "failed" || payment === "cancelled") && (
        <div role="alert" className="mt-5 flex gap-3 border-l-4 border-terracotta bg-terracotta-100 px-4 py-3 text-sm">
          <AlertIcon size={18} className="shrink-0 text-terracotta" />
          {payment === "failed" ? t("checkout.failed") : t("checkout.cancelled")}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-12">
        <div className="space-y-4">
          <Step
            n={1}
            title={t("checkout.step1")}
            active={step === 1}
            done={step > 1}
            onEdit={() => setStep(1)}
            summary={
              <div className="grid gap-4 sm:grid-cols-2">
                <span>{user?.email ?? email}</span>
                <AddressText a={address} />
              </div>
            }
          >
            <form onSubmit={submitContact} noValidate className="space-y-6">
              {user ? (
                <p className="bg-linen-200 px-4 py-3 text-sm">{t("checkout.loggedInAs", { email: user.email })}</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
                  <div>
                    <p className="mb-1 font-medium">{t("checkout.guest")}</p>
                    <p className="mb-3 text-sm text-muted">{t("checkout.guestText")}</p>
                    <label htmlFor="co-email" className="label">{t("checkout.email")}</label>
                    <input id="co-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!emailError} aria-describedby={emailError ? "co-email-err" : undefined} className="field" />
                    {emailError && <p id="co-email-err" className="mt-1 text-xs text-terracotta">{emailError}</p>}
                  </div>
                  <div className="bg-linen-200 p-4 text-sm md:mt-7 md:w-56">
                    <p>{t("checkout.haveAccount")}</p>
                    <A to="/login" query={{ next: "/checkout" }} className="font-medium underline underline-offset-4">{t("checkout.loginLink")}</A>
                  </div>
                </div>
              )}

              <div>
                <p className="mb-3 font-medium">{t("checkout.deliverTo")}</p>
                {user && user.addresses.length > 0 && (
                  <fieldset className="mb-4 space-y-2">
                    <legend className="sr-only">{t("checkout.savedAddresses")}</legend>
                    {user.addresses.map((a) => (
                      <label key={a.id} className={`flex cursor-pointer gap-3 border p-4 ${savedId === a.id ? "border-forest bg-linen-50" : "border-linen-300"}`}>
                        <input type="radio" name="addr" checked={savedId === a.id} onChange={() => setSavedId(a.id)} className="mt-1 accent-forest" />
                        <span className="flex-1"><AddressText a={a} /></span>
                        {a.isDefault && <span className="self-start bg-linen-200 px-2 py-0.5 text-xs">{t("address.default")}</span>}
                      </label>
                    ))}
                    <label className={`flex cursor-pointer gap-3 border p-4 ${savedId === "new" ? "border-forest bg-linen-50" : "border-linen-300"}`}>
                      <input type="radio" name="addr" checked={savedId === "new"} onChange={() => setSavedId("new")} className="accent-forest" />
                      <span>{t("checkout.newAddress")}</span>
                    </label>
                  </fieldset>
                )}
                {savedId === "new" && (
                  <>
                    <AddressFields value={form.value} onChange={form.change} errors={form.errors} />
                    {user && (
                      <label className="mt-4 flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} className="h-4 w-4 accent-forest" />
                        {t("address.save")}
                      </label>
                    )}
                  </>
                )}
              </div>
              <button className="btn btn-primary w-full sm:w-auto">{t("checkout.continue")}</button>
            </form>
          </Step>

          <Step
            n={2}
            title={t("checkout.step2")}
            active={step === 2}
            done={step > 2}
            onEdit={() => setStep(2)}
            summary={t("cart.parcelsNote", { count: totals.groups.length })}
          >
            <p className="mb-4 flex items-center gap-2 text-sm text-muted"><TruckIcon size={18} className="text-gold-700" /> {t("checkout.deliveryText")}</p>
            <ul className="space-y-3">
              {totals.groups.map((g, i) => {
                const brand = catalog.brands.find((b) => b.id === g.brandId)!;
                return (
                  <li key={g.brandId} className="border border-linen-300 p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-medium">{t("cart.parcel", { n: i + 1, total: totals.groups.length })} · {t("cart.shipsFrom", { brand: brand.name })}</p>
                      <p className="text-sm">{g.shipping === 0 ? t("cart.free") : formatMoney(g.shipping)}</p>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {t("checkout.workingDays", { min: brand.shippingDays[0], max: brand.shippingDays[1] })} · {t("checkout.arrives", { date: formatDate(estimatedDelivery(brand, now)) })}
                    </p>
                    <div className="mt-3 flex gap-2">
                      {g.lines.map((l) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={l.variant.sku} src={l.product.images[0]} alt={tl(l.product.name)} title={`${tl(l.product.name)} · ${l.variant.size} × ${l.item.qty}`} className="h-16 w-12 object-cover" />
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
            <button className="btn btn-primary mt-5 w-full sm:w-auto" onClick={() => setStep(3)}>{t("checkout.continue")}</button>
          </Step>

          <Step n={3} title={t("checkout.step3")} active={step === 3} done={step > 3} onEdit={() => setStep(3)} summary={<PaymentBadge method={method} />}>
            <fieldset className="space-y-2">
              <legend className="mb-3 font-medium">{t("checkout.paymentMethod")}</legend>
              {methods.map((m) => (
                <label key={m.id} className={`flex cursor-pointer items-center gap-4 border p-4 ${method === m.id ? "border-forest bg-linen-50" : "border-linen-300"}`}>
                  <input type="radio" name="pay" checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-forest" />
                  <span className="flex-1">
                    <span className="block font-medium">{t(`checkout.${m.id}`)}</span>
                    <span className="block text-xs text-muted">{m.text}</span>
                  </span>
                  <PaymentBadge method={m.id} />
                </label>
              ))}
            </fieldset>
            <button className="btn btn-primary mt-5 w-full sm:w-auto" onClick={() => setStep(4)}>{t("checkout.continue")}</button>
          </Step>

          <Step n={4} title={t("checkout.step4")} active={step === 4} done={false} onEdit={() => setStep(4)}>
            <div className="grid gap-5 text-sm sm:grid-cols-3">
              <div>
                <p className="mb-1 font-medium">{t("checkout.contact")}</p>
                <p className="break-all text-muted">{user?.email ?? email}</p>
              </div>
              <div>
                <p className="mb-1 font-medium">{t("checkout.deliverTo")}</p>
                <div className="text-muted"><AddressText a={address} /></div>
              </div>
              <div>
                <p className="mb-1 font-medium">{t("checkout.paymentMethod")}</p>
                <PaymentBadge method={method} />
              </div>
            </div>
            <div className="mt-6 space-y-3 border-t border-linen-300 pt-5">
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setTermsError(false); }} className="mt-0.5 h-4 w-4 accent-forest" aria-invalid={termsError} aria-describedby="terms-err" />
                <span>
                  {t("checkout.terms", { terms: "§T§", privacy: "§P§" }).split(/(§T§|§P§)/).map((part, i) =>
                    part === "§T§" ? <A key={i} to="/terms" target="_blank" className="link">{t("checkout.termsLink")}</A> : part === "§P§" ? <A key={i} to="/privacy" target="_blank" className="link">{t("checkout.privacyLink")}</A> : part,
                  )}
                </span>
              </label>
              <p className="pl-7 text-xs text-muted">{t("checkout.withdrawal")}</p>
              {termsError && <p id="terms-err" role="alert" className="pl-7 text-xs text-terracotta">{t("checkout.termsRequired")}</p>}
              {stockError && <p role="alert" className="text-xs text-terracotta">{t("checkout.fixStock")} <A to="/cart" className="link">{t("cart.viewBag")}</A></p>}
            </div>
            <button className="btn btn-primary mt-5 w-full" onClick={placeOrder} disabled={step !== 4}>
              {t("checkout.placeOrder", { amount: formatMoney(totals.total) })}
            </button>
          </Step>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-5 p-5">
            <h2 className="text-2xl">{t("cart.summary")}</h2>
            <ul className="space-y-3">
              {totals.groups.flatMap((g) => g.lines).map((l) => (
                <li key={l.variant.sku} className="flex gap-3 text-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.product.images[0]} alt="" className="h-16 w-12 shrink-0 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{tl(l.product.name)}</p>
                    <p className="text-xs text-muted">{l.variant.size} · × {l.item.qty}</p>
                  </div>
                  <p>{formatMoney(l.lineTotal)}</p>
                </li>
              ))}
            </ul>
            <DiscountForm />
            <SummaryRows
              vatRate={settings.vatRate}
              n={{ subtotal: totals.subtotal, shipping: totals.shipping, discount: totals.discount, shippingDiscount: totals.shippingDiscount, total: totals.total, vat: totals.vat, parcels: totals.groups.length, discountCode: totals.discountCode?.code }}
            />
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}
