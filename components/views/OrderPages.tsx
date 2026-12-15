"use client";

import { useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { returnableQty, returnDaysLeft } from "@/lib/orders";
import type { Order, Parcel, ReturnRequest, ReturnStatus } from "@/lib/types";
import { A, Breadcrumbs, PageContainer, useNow } from "@/components/shop/common";
import { AddressText } from "@/components/shop/AddressForm";
import { PaymentBadge } from "@/components/shop/PaymentBadge";
import { SummaryRows } from "@/components/shop/Summary";
import { OrderStatusBadge, ParcelStatusBadge, useLocationLabel } from "@/components/shop/OrderBits";
import { AlertIcon, CheckIcon, ChevronDown, ReturnIcon, TruckIcon } from "@/components/ui/icons";
import { AccountLayout } from "./AccountPages";
import { NotFoundPage } from "./NotFoundPage";

const STEPS = ["awaiting_shipment", "shipped", "in_transit", "out_for_delivery", "delivered"] as const;

function ParcelCard({ order, parcel, index, returns, open, onToggle }: { order: Order; parcel: Parcel; index: number; returns: ReturnRequest[]; open: boolean; onToggle: () => void }) {
  const { t, tl } = useApp();
  const loc = useLocationLabel();
  const catalog = api.getCatalog();
  const settings = api.getSettings();
  const itemBrand = (it: Parcel["items"][number]) => {
    const id = it.brandId ?? catalog.products.find((pr) => pr.id === it.productId)?.brandId ?? parcel.brandId;
    return catalog.brands.find((b) => b.id === id);
  };
  const brandNames = [...new Set(parcel.items.map((it) => itemBrand(it)?.name).filter(Boolean))];
  const parcelTitle = order.parcels.length === 1 ? t("cart.oneBoxHeader") : (brandNames[0] ?? t("cart.oneBoxHeader"));
  const now = useNow();
  const user = api.currentUser();
  const delivered = parcel.status === "delivered";
  const daysLeft = returnDaysLeft(parcel.deliveredAt, now, settings.returnDays);
  const canReturn = delivered && daysLeft > 0 && parcel.items.some((i) => returnableQty(parcel, i.sku, returns) > 0) && !!order.userId && order.userId === user?.id;
  const reached = parcel.status === "delayed" ? 2 : STEPS.indexOf(parcel.status as (typeof STEPS)[number]);
  const events = [...parcel.events].reverse();
  const colourName = (id: string) => tl(catalog.colours.find((c) => c.id === id)?.name);
  const itemCount = parcel.items.reduce((n, i) => n + i.qty, 0);
  const parcelTotal = parcel.items.reduce((n, i) => n + i.unitPrice * i.qty, 0);
  const dateLine = delivered && parcel.deliveredAt ? t("orders.deliveredOn", { date: formatDate(parcel.deliveredAt) }) : t("orders.estimated", { date: formatDate(parcel.estimatedDelivery) });

  return (
    <section className={`card transition-shadow ${open ? "shadow-md" : ""}`} aria-labelledby={`parcel-${parcel.id}`}>
      {/* Summary row: always visible; toggles the details below. */}
      <h2 id={`parcel-${parcel.id}`} className="m-0 font-sans text-base font-normal tracking-normal">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`parcel-body-${parcel.id}`}
          className="group flex w-full items-center gap-3 p-4 text-left hover:bg-linen-200/50 md:gap-5 md:p-5"
        >
          <span className="flex shrink-0 -space-x-4" aria-hidden>
            {parcel.items.slice(0, 3).map((it) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={it.sku} src={it.image} alt="" className="h-14 w-11 border-2 border-linen-50 object-cover md:h-16 md:w-12" />
            ))}
            {parcel.items.length > 3 && (
              <span className="grid h-14 w-11 place-items-center border-2 border-linen-50 bg-linen-200 text-xs md:h-16 md:w-12">+{parcel.items.length - 3}</span>
            )}
          </span>
          <span className="min-w-0 flex-1">
            {order.parcels.length > 1 && (
              <span className="block text-[11px] uppercase tracking-wider text-muted">{t("orders.parcel", { n: index + 1, total: order.parcels.length })}</span>
            )}
            <span className="block truncate font-serif text-xl leading-tight md:text-2xl">{parcelTitle}</span>
            {brandNames.length > 0 && <span className="mt-0.5 block truncate text-xs text-muted">{brandNames.join(" · ")}</span>}
            <span className="mt-0.5 block text-xs text-muted">
              {itemCount === 1 ? t("orders.item") : t("orders.items", { count: itemCount })} · {formatMoney(parcelTotal)}
              <span className="hidden md:inline"> · {dateLine}</span>
            </span>
            <span className="mt-0.5 block text-xs text-muted md:hidden">{dateLine}</span>
            {canReturn && <span className="mt-1 block text-xs text-gold-700">{t("orders.returnHint", { days: daysLeft })}</span>}
          </span>
          <span className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-4">
            <ParcelStatusBadge status={parcel.status} />
            <span className="flex items-center gap-1 text-xs text-muted group-hover:text-forest">
              <span className="hidden md:inline">{open ? t("orders.hideDetails") : t("orders.showDetails")}</span>
              <ChevronDown size={18} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
            </span>
          </span>
        </button>
      </h2>

      {/* Details: collapsed by default. */}
      <div
        id={`parcel-body-${parcel.id}`}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
      <div className="min-h-0 overflow-hidden">
      <div className="border-t border-linen-300">
      {/* Progress */}
      <div className="px-4 pt-5 md:px-5">
        <ol className="grid grid-cols-5 gap-1" aria-label={t("orders.timeline")}>
          {STEPS.map((s, i) => (
            <li key={s} className="text-center">
              <span className={`block h-1.5 ${i <= reached ? (parcel.status === "delayed" && i === reached ? "bg-terracotta" : "bg-forest") : "bg-linen-300"}`} />
              <span className={`mt-2 hidden text-[11px] sm:block ${i <= reached ? "text-forest" : "text-muted"}`}>{t(`status.${s}`)}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-6 p-4 md:grid-cols-2 md:p-5">
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted">{t("orders.carrier")}</dt>
              <dd>{parcel.carrier ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{t("orders.tracking")}</dt>
              <dd className="break-all font-mono text-[13px]">{parcel.trackingNumber ?? <span className="font-sans text-xs text-muted">{t("orders.trackingPending")}</span>}</dd>
            </div>
          </dl>
          <ul className="space-y-3">
            {parcel.items.map((it) => {
              const b = itemBrand(it);
              return (
                <li key={it.sku} className="flex gap-3 text-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={it.image} alt="" className="h-20 w-16 object-cover" />
                  <div className="flex-1">
                    {b && <A to={`/b/${b.slug}`} className="block text-[11px] uppercase tracking-wider text-muted hover:text-forest">{b.name}</A>}
                    <p>{tl(it.name)}</p>
                    <p className="text-xs text-muted">{colourName(it.colour)} · {it.size} · × {it.qty}</p>
                  </div>
                  <p>{formatMoney(it.unitPrice * it.qty)}</p>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-linen-300 pt-3 text-sm">
            {canReturn ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-gold-700">{t("orders.returnDaysLeft", { days: daysLeft })}</span>
                <A to="/account/returns/new" query={{ order: order.id, parcel: parcel.id }} className="btn btn-outline h-10 min-h-0">
                  <ReturnIcon size={16} /> {t("orders.returnItems")}
                </A>
              </div>
            ) : (
              <p className="text-xs text-muted">{delivered ? (daysLeft > 0 ? "" : t("orders.returnExpired")) : t("orders.returnNotYet")}</p>
            )}
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium">{t("orders.timeline")}</p>
          <ol className="relative space-y-4 border-l border-linen-300 pl-5" aria-live="polite">
            {events.map((e, i) => (
              <li key={`${e.status}-${e.at}`} className="relative">
                <span className={`absolute -left-[27px] top-1 grid h-3.5 w-3.5 place-items-center rounded-full ring-4 ring-linen-50 ${i === 0 ? (e.status === "delayed" ? "bg-terracotta" : "bg-forest") : "bg-linen-300"}`} />
                <p className={`text-sm ${i === 0 ? "font-medium" : ""}`}>
                  {e.status === "delayed" && <AlertIcon size={14} className="mr-1 inline text-terracotta" />}
                  {t(`status.${e.status}`)}
                </p>
                <p className="text-xs text-muted">{loc(e.location)}</p>
                <p className="text-xs text-muted">{formatDateTime(e.at)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      </div>
      </div>
      </div>
    </section>
  );
}

const RETURN_STEPS: ReturnStatus[] = ["requested", "approved", "received", "refunded"];

function ReturnCard({ r, order }: { r: ReturnRequest; order: Order }) {
  const { t, tl } = useApp();
  const parcel = order.parcels.find((p) => p.id === r.parcelId);
  const idx = RETURN_STEPS.indexOf(r.status);
  return (
    <div className="card p-4 md:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-medium">{t("returns.number", { number: r.number })}</p>
        <p className="text-sm">{r.status === "refunded" ? t("orders.refunded", { amount: formatMoney(r.refundAmount) }) : t("orders.pendingRefund", { amount: formatMoney(r.refundAmount) })}</p>
      </div>
      <ol className="mt-4 grid grid-cols-4 gap-1">
        {RETURN_STEPS.map((s, i) => (
          <li key={s}>
            <span className={`block h-1.5 ${i <= idx ? "bg-sage" : "bg-linen-300"}`} />
            <span className={`mt-1.5 flex items-center gap-1 text-[11px] ${i <= idx ? "" : "text-muted"}`}>
              {i <= idx && <CheckIcon size={12} />} {t(`returns.status_${s}`)}
            </span>
          </li>
        ))}
      </ol>
      <ul className="mt-3 text-xs text-muted">
        {r.items.map((i) => {
          const it = parcel?.items.find((x) => x.sku === i.sku);
          return <li key={i.sku}>{tl(it?.name)} · {it?.size} × {i.qty} · {t(`returns.reason_${r.reason}`)}</li>;
        })}
      </ul>
    </div>
  );
}

function OrderDetail({ order }: { order: Order }) {
  const { t, route } = useApp();
  // Single-box orders open immediately; multi-parcel orders expand on click or ?parcel=<id>.
  const [openIds, setOpenIds] = useState<Set<string>>(() => {
    const p = route.query.get("parcel");
    if (p && order.parcels.some((x) => x.id === p)) return new Set([p]);
    return order.parcels.length === 1 ? new Set([order.parcels[0].id]) : new Set();
  });
  const allOpen = openIds.size === order.parcels.length;
  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const returns = api.getReturns().filter((r) => r.orderId === order.id);
  const refunded = returns.filter((r) => r.status === "refunded").reduce((s, r) => s + r.refundAmount, 0);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <OrderStatusBadge order={order} />
        <span className="text-muted">{t("orders.placed", { date: formatDateTime(order.createdAt) })}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs text-muted"><TruckIcon size={16} /> {t("orders.liveNote")}</p>
        {order.parcels.length > 1 && (
          <button
            type="button"
            onClick={() => setOpenIds(allOpen ? new Set() : new Set(order.parcels.map((p) => p.id)))}
            className="text-sm underline underline-offset-4 hover:text-gold-700"
          >
            {allOpen ? t("orders.collapseAll") : t("orders.expandAll")}
          </button>
        )}
      </div>
      <div className="space-y-3">
        {order.parcels.map((p, i) => (
          <ParcelCard key={p.id} order={order} parcel={p} index={i} returns={returns} open={openIds.has(p.id)} onToggle={() => toggle(p.id)} />
        ))}
      </div>
      {returns.length > 0 && (
        <section>
          <h2 className="mb-3 text-3xl">{t("orders.returnsTitle")}</h2>
          <div className="space-y-3">
            {returns.map((r) => <ReturnCard key={r.id} r={r} order={order} />)}
          </div>
        </section>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-4 p-5">
          <div>
            <p className="mb-1 text-sm font-medium">{t("orders.address")}</p>
            <AddressText a={order.shippingAddress} />
          </div>
          <div>
            <p className="mb-1 text-sm font-medium">{t("orders.payment")}</p>
            <PaymentBadge method={order.paymentMethod} />
          </div>
        </div>
        <div className="card p-5">
          <p className="mb-3 text-sm font-medium">{t("orders.summary")}</p>
          <SummaryRows n={{ subtotal: order.subtotal, shipping: order.shippingTotal, discount: order.discount, total: order.total, vat: order.vatIncluded, parcels: order.parcels.length, discountCode: order.discountCode }} />
          {refunded > 0 && (
            <p className="mt-3 flex justify-between border-t border-linen-300 pt-3 text-sm text-sage">
              <span>{t("orders.refund")}</span>
              <span>{formatMoney(-refunded)}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function OrderDetailPage({ orderId }: { orderId: string }) {
  useStoreVersion();
  const { t, route } = useApp();
  const detailKey = `${orderId}:${route.query.get("parcel") ?? ""}`;
  const user = api.currentUser();
  const order = api.getOrder(orderId);
  if (!order) {
    if (!user) return <AccountLayout title="">{null}</AccountLayout>;
    return <NotFoundPage message={t("orders.notFound")} />;
  }
  if (!order.userId || order.userId !== user?.id) {
    // Guest order (placed on this device or looked up via /track)
    return (
      <PageContainer className="pt-6 md:pt-8">
        <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("track.title"), to: "/track" }, { label: order.number }]} />
        <h1 className="mb-1 text-4xl md:text-5xl">{t("orders.number", { number: order.number })}</h1>
        <p className="mb-6 text-sm text-muted">{t("orders.guestOrder")} · {order.email}</p>
        <OrderDetail key={detailKey} order={order} />
      </PageContainer>
    );
  }
  return (
    <AccountLayout title={t("orders.number", { number: order.number })}>
      <OrderDetail key={detailKey} order={order} />
    </AccountLayout>
  );
}

export function TrackPage() {
  const { t, navigate } = useApp();
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  return (
    <PageContainer className="pt-10 md:pt-16">
      <div className="card mx-auto max-w-lg p-6 md:p-8">
        <h1 className="text-4xl">{t("track.title")}</h1>
        <p className="mt-2 text-sm text-muted">{t("track.text")}</p>
        <form
          className="mt-6 space-y-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const o = api.trackGuestOrder(number, email);
            if (!o) setError(t("track.notFound"));
            else navigate(`/account/orders/${o.id}`);
          }}
        >
          {error && <p role="alert" className="bg-terracotta-100 px-3 py-2 text-sm text-terracotta">{error}</p>}
          <div>
            <label htmlFor="tr-number" className="label">{t("track.number")}</label>
            <input id="tr-number" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="ZZ-2026-12345" className="field" />
          </div>
          <div>
            <label htmlFor="tr-email" className="label">{t("track.email")}</label>
            <input id="tr-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
          </div>
          <button className="btn btn-primary w-full">{t("track.submit")}</button>
        </form>
      </div>
    </PageContainer>
  );
}
