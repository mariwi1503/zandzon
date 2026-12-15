"use client";

import { useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { refundFor } from "@/lib/pricing";
import { returnableQty, returnDaysLeft } from "@/lib/orders";
import type { ReturnReason, ReturnRequest } from "@/lib/types";
import { A, Qty, useNow } from "@/components/shop/common";
import { CheckIcon } from "@/components/ui/icons";
import { AccountLayout } from "./AccountPages";

const REASONS: ReturnReason[] = ["size", "not_as_expected", "damaged", "other"];

export function ReturnNewPage() {
  useStoreVersion();
  const { t, tl, route } = useApp();
  const orderId = route.query.get("order") ?? "";
  const parcelId = route.query.get("parcel") ?? "";
  const order = api.getOrder(orderId);
  const parcel = order?.parcels.find((p) => p.id === parcelId);
  const returns = api.getReturns();
  const catalog = api.getCatalog();
  const settings = api.getSettings();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [reason, setReason] = useState<ReturnReason>("size");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<ReturnRequest["method"]>("drop_off");
  const [error, setError] = useState("");
  const [created, setCreated] = useState<ReturnRequest | null>(null);
  const now = useNow();

  const eligible = !!parcel && parcel.status === "delivered" && returnDaysLeft(parcel.deliveredAt, now, settings.returnDays) > 0;
  const brandForItem = (it: { productId: string; brandId?: string }) => {
    const id = it.brandId ?? catalog.products.find((pr) => pr.id === it.productId)?.brandId ?? parcel?.brandId;
    return catalog.brands.find((b) => b.id === id);
  };

  if (created && parcel && order) {
    return (
      <AccountLayout title={t("returns.confirmTitle")}>
        <div className="card max-w-2xl p-6">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-sage text-linen"><CheckIcon /></span>
          <p className="mt-4">{t("returns.confirmText", { number: created.number })}</p>
          <p className="mt-1 text-sm text-muted">{t("returns.refundEstimate")}: {formatMoney(created.refundAmount)}</p>
          <h2 className="mt-6 text-2xl">{t("returns.instructions")}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
            <li>{t("returns.instruction1")}</li>
            <li>{t("returns.instruction2")}</li>
            <li>{t("returns.instruction3", { address: `Zand & Zon Retouren, Haarlem, ${t("countries.NL")}` })}</li>
            <li>{t("returns.instruction4")}</li>
          </ol>
          <div className="mt-6 flex items-center gap-4">
            <div className="grid h-24 w-24 grid-cols-6 gap-px bg-forest p-1.5" aria-hidden="true">
              {Array.from({ length: 36 }, (_, i) => (
                <span key={i} className={(i * 7 + created.number.length * 3) % 5 < 2 ? "bg-linen" : "bg-forest"} />
              ))}
            </div>
            <p className="font-mono text-sm">{created.number}</p>
          </div>
          <A to={`/account/orders/${order.id}`} className="btn btn-primary mt-6">{t("returns.backToOrder")}</A>
        </div>
      </AccountLayout>
    );
  }

  if (!order || !parcel || !eligible) {
    return (
      <AccountLayout title={t("returns.title")}>
        <p className="text-muted">{t("returns.notEligible")}</p>
        <A to="/account/orders" className="btn btn-outline mt-4">{t("account.orders")}</A>
      </AccountLayout>
    );
  }

  const selected = parcel.items.map((i) => ({ ...i, returnQty: qty[i.sku] ?? 0 }));
  const refund = refundFor(selected);

  return (
    <AccountLayout title={t("returns.title")}>
      <form
        className="max-w-3xl space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          const items = selected.filter((i) => i.returnQty > 0).map((i) => ({ sku: i.sku, qty: i.returnQty }));
          if (!items.length) {
            setError(t("returns.minOne"));
            return;
          }
          setCreated(api.createReturn({ orderId: order.id, parcelId: parcel.id, items, reason, note, method }));
          window.scrollTo(0, 0);
        }}
      >
        <p className="text-muted">{t("returns.intro")}</p>
        <p className="text-sm">{t("orders.number", { number: order.number })}</p>
        <fieldset className="card p-5">
          <legend className="sr-only">{t("returns.selectItems")}</legend>
          <p className="mb-3 font-medium">{t("returns.selectItems")}</p>
          <ul className="divide-y divide-linen-300">
            {parcel.items.map((it) => {
              const max = returnableQty(parcel, it.sku, returns);
              const on = (qty[it.sku] ?? 0) > 0;
              const b = brandForItem(it);
              return (
                <li key={it.sku} className={`flex flex-wrap items-center gap-4 py-3 ${max === 0 ? "opacity-50" : ""}`}>
                  <input
                    type="checkbox"
                    id={`ret-${it.sku}`}
                    disabled={max === 0}
                    checked={on}
                    onChange={(e) => {
                      setQty({ ...qty, [it.sku]: e.target.checked ? 1 : 0 });
                      setError("");
                    }}
                    className="h-4 w-4 accent-forest"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={it.image} alt="" className="h-16 w-12 object-cover" />
                  <label htmlFor={`ret-${it.sku}`} className="min-w-0 flex-1 text-sm">
                    {b && <span className="block text-[11px] uppercase tracking-wider text-muted">{b.name}</span>}
                    <span className="block">{tl(it.name)}</span>
                    <span className="text-xs text-muted">{it.size} · {formatMoney(it.unitPrice)}</span>
                  </label>
                  {on && max > 1 && (
                    <Qty value={qty[it.sku]} max={max} onChange={(v) => setQty({ ...qty, [it.sku]: v })} labels={{ dec: t("cart.decrease"), inc: t("cart.increase"), qty: t("returns.qty") }} />
                  )}
                </li>
              );
            })}
          </ul>
          {error && <p role="alert" className="mt-2 text-sm text-terracotta">{error}</p>}
        </fieldset>

        <fieldset className="card p-5">
          <legend className="sr-only">{t("returns.reason")}</legend>
          <p className="mb-3 font-medium">{t("returns.reason")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {REASONS.map((r) => (
              <label key={r} className={`flex cursor-pointer items-center gap-3 border p-3 text-sm ${reason === r ? "border-forest bg-linen-50" : "border-linen-300"}`}>
                <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="accent-forest" />
                {t(`returns.reason_${r}`)}
              </label>
            ))}
          </div>
          <label htmlFor="ret-note" className="label mt-4">{t("returns.note")}</label>
          <textarea id="ret-note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="field" />
        </fieldset>

        <fieldset className="card p-5">
          <legend className="sr-only">{t("returns.method")}</legend>
          <p className="mb-3 font-medium">{t("returns.method")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {(["drop_off", "pickup"] as const).map((m) => (
              <label key={m} className={`flex cursor-pointer items-center gap-3 border p-3 text-sm ${method === m ? "border-forest bg-linen-50" : "border-linen-300"}`}>
                <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="accent-forest" />
                {t(`returns.method_${m}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm">{t("returns.refundEstimate")}: <strong>{formatMoney(refund)}</strong></p>
          <button className="btn btn-primary">{t("returns.submit")}</button>
        </div>
      </form>
    </AccountLayout>
  );
}
