"use client";

import { useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import { estimatedDelivery } from "@/lib/orders";
import { A, EmptyState, PageContainer } from "@/components/shop/common";
import { PaymentBadge } from "@/components/shop/PaymentBadge";
import { SummaryRows } from "@/components/shop/Summary";
import { AddressText } from "@/components/shop/AddressForm";
import { CheckIcon, ShieldIcon, TruckIcon } from "@/components/ui/icons";
import { LogoMark } from "@/components/ui/Logo";

export function PaymentPage() {
  useStoreVersion();
  const { t, navigate, ui } = useApp();
  const draft = api.getCheckoutDraft();
  const [busy, setBusy] = useState(false);
  if (!draft) {
    return (
      <EmptyState title={t("checkout.title")} text={t("checkout.emptyBag")}>
        <A to="/cart" className="btn btn-primary">{t("cart.viewBag")}</A>
      </EmptyState>
    );
  }
  const totals = api.getCartTotals(draft.address.country);
  const pay = () => {
    setBusy(true);
    setTimeout(() => {
      const res = api.createOrder(draft);
      if ("error" in res) {
        setBusy(false);
        ui.toast(res.error === "stock" ? t("checkout.fixStock") : t("checkout.emptyBag"), "error");
        navigate("/cart");
        return;
      }
      navigate(`/order/${res.id}/success`);
    }, 900);
  };
  return (
    <div className="min-h-[85vh] bg-[#ECEEF1] px-4 py-10 font-sans text-[#1b1f24]">
      <div className="mx-auto max-w-md">
        <p className="mb-4 rounded bg-[#FFF4D6] px-4 py-2 text-center text-sm font-medium text-[#6B4E00]">{t("payment.demo")}</p>
        <div className="overflow-hidden rounded-xl bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-black/5 px-6 py-5">
            <PaymentBadge method={draft.paymentMethod} large />
            <span className="flex items-center gap-1 text-xs text-black/50"><ShieldIcon size={14} /> Demo Pay</span>
          </div>
          <div className="space-y-4 px-6 py-6">
            <div className="flex items-center gap-3">
              <LogoMark size={36} />
              <div>
                <p className="text-sm text-black/60">{t("payment.merchant")}</p>
                <p className="text-xs text-black/40">{t("payment.order")} · {draft.email}</p>
              </div>
            </div>
            <div className="rounded-lg bg-[#F5F6F8] px-4 py-4">
              <p className="text-xs uppercase tracking-wider text-black/50">{t("payment.amount")}</p>
              <p className="text-3xl font-semibold">{formatMoney(totals.total)}</p>
            </div>
            <p className="text-sm text-black/60">{t("payment.explain")}</p>
            {busy ? (
              <div className="flex items-center justify-center gap-3 py-4 text-sm" role="status">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                {t("payment.processing")}
              </div>
            ) : (
              <div className="grid gap-2">
                <button onClick={pay} className="h-12 rounded-lg bg-[#1F7A4D] font-semibold text-white hover:bg-[#186640]">{t("payment.pay")} {formatMoney(totals.total)}</button>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => navigate("/checkout", { query: { payment: "failed" } })} className="h-11 rounded-lg border border-[#C2412D]/40 font-medium text-[#C2412D] hover:bg-[#C2412D]/5">{t("payment.fail")}</button>
                  <button onClick={() => navigate("/checkout", { query: { payment: "cancelled" } })} className="h-11 rounded-lg border border-black/15 font-medium hover:bg-black/5">{t("payment.cancel")}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SuccessPage({ orderId }: { orderId: string }) {
  useStoreVersion();
  const { t, tl } = useApp();
  const order = api.getOrder(orderId);
  const catalog = api.getCatalog();
  const user = api.currentUser();
  if (!order) {
    return (
      <EmptyState title={t("notFound.title")} text={t("success.notFound")}>
        <A to="/" className="btn btn-primary">{t("notFound.home")}</A>
      </EmptyState>
    );
  }
  const created = new Date(order.createdAt).getTime();
  return (
    <PageContainer className="pt-10 md:pt-14">
      <div className="mx-auto max-w-3xl text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage text-linen">
          <CheckIcon size={30} />
        </span>
        <h1 className="mt-5 text-4xl md:text-5xl">{t("success.title")}</h1>
        <p className="mt-3 text-muted">{t("success.text")}</p>
        <p className="mt-2 text-sm text-muted">{t("success.confirmation", { email: order.email })}</p>
        <p className="mt-6 inline-block border border-forest/20 bg-linen-50 px-5 py-3">
          <span className="block text-xs uppercase tracking-wider text-muted">{t("success.number")}</span>
          <span className="font-serif text-2xl">{order.number}</span>
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-4xl">
        <div className="flex gap-3 border-l-4 border-gold bg-linen-50 p-5">
          <TruckIcon className="shrink-0 text-gold-700" />
          <div>
            <p className="font-medium">{t("success.separate")}</p>
            <p className="text-sm text-muted">{t("success.separateText", { count: order.parcels.length })}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {order.parcels.map((p, i) => {
            const brand = catalog.brands.find((b) => b.id === p.brandId)!;
            return (
              <div key={p.id} className="card p-5">
                <p className="text-xs uppercase tracking-wider text-muted">{t("cart.parcel", { n: i + 1, total: order.parcels.length })}</p>
                <p className="mt-1 font-serif text-2xl">{brand.name}</p>
                <p className="mt-1 text-xs text-muted">{t("checkout.arrives", { date: formatDate(p.estimatedDelivery || estimatedDelivery(brand, created)) })}</p>
                <ul className="mt-4 space-y-3">
                  {p.items.map((it) => (
                    <li key={it.sku} className="flex gap-3 text-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={it.image} alt="" className="h-14 w-11 object-cover" />
                      <span className="flex-1">
                        <span className="block">{tl(it.name)}</span>
                        <span className="text-xs text-muted">{it.size} · × {it.qty}</span>
                      </span>
                      <span>{formatMoney(it.unitPrice * it.qty)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex justify-between border-t border-linen-300 pt-3 text-sm">
                  <span>{t("cart.shipping")}</span>
                  <span>{p.shippingCost === 0 ? t("cart.free") : formatMoney(p.shippingCost)}</span>
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="card p-5">
            <p className="mb-2 font-medium">{t("orders.address")}</p>
            <AddressText a={order.shippingAddress} />
            <p className="mb-2 mt-4 font-medium">{t("orders.payment")}</p>
            <PaymentBadge method={order.paymentMethod} />
          </div>
          <div className="card p-5">
            <SummaryRows n={{ subtotal: order.subtotal, shipping: order.shippingTotal, discount: order.discount, total: order.total, vat: order.vatIncluded, parcels: order.parcels.length, discountCode: order.discountCode }} />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {user ? (
            <A to={`/account/orders/${order.id}`} className="btn btn-primary">{t("success.view")}</A>
          ) : (
            <A to={`/account/orders/${order.id}`} className="btn btn-primary">{t("success.track")}</A>
          )}
          <A to="/" className="btn btn-outline">{t("success.continue")}</A>
        </div>
      </div>
    </PageContainer>
  );
}
