"use client";

import { useApp } from "@/components/app/context";
import { orderStatus } from "@/lib/orders";
import type { Order, ParcelStatus } from "@/lib/types";

export function useOrderStatusLabel() {
  const { t } = useApp();
  return (order: Pick<Order, "parcels">) => {
    const s = orderStatus(order);
    return s.kind === "partially_delivered" ? t("orders.status_partially_delivered", { delivered: s.delivered, total: s.total }) : t(`orders.status_${s.kind}`);
  };
}

export function OrderStatusBadge({ order }: { order: Pick<Order, "parcels"> }) {
  const label = useOrderStatusLabel();
  const s = orderStatus(order);
  const style =
    s.kind === "delivered" ? "bg-sage-100 text-forest" : s.kind === "partially_delivered" ? "bg-gold/25 text-gold-700" : s.kind === "shipped" ? "bg-linen-200 text-forest" : "bg-linen-200 text-muted";
  return <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium ${style}`}>{label(order)}</span>;
}

export function ParcelStatusBadge({ status }: { status: ParcelStatus }) {
  const { t } = useApp();
  const style =
    status === "delivered"
      ? "bg-sage-100 text-forest"
      : status === "delayed"
        ? "bg-terracotta-100 text-terracotta"
        : status === "awaiting_shipment"
          ? "bg-linen-200 text-muted"
          : "bg-gold/25 text-gold-700";
  return <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium ${style}`}>{t(`status.${status}`)}</span>;
}

/** "sorting|Utrecht" -> "Sorting centre Utrecht" in the current language. */
export function useLocationLabel() {
  const { t } = useApp();
  return (loc: string) => {
    const [key, place] = loc.split("|");
    return place !== undefined ? t(`loc.${key}`, { place }) : loc;
  };
}
