"use client";

import { useApp } from "@/components/app/context";
import { formatMoney } from "@/lib/format";

export interface SummaryNumbers {
  subtotal: number;
  shipping: number;
  discount: number;
  shippingDiscount?: number;
  total: number;
  vat: number;
  parcels: number;
  discountCode?: string | null;
}

export function SummaryRows({ n, vatRate = 21 }: { n: SummaryNumbers; vatRate?: number }) {
  const { t } = useApp();
  return (
    <dl className="space-y-2.5 text-sm">
      <div className="flex justify-between">
        <dt>{t("cart.subtotal")}</dt>
        <dd>{formatMoney(n.subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>{n.parcels === 1 ? t("cart.shippingParcel") : t("cart.shippingParcels", { count: n.parcels })}</dt>
        <dd>{n.shipping === 0 ? t("cart.free") : formatMoney(n.shipping)}</dd>
      </div>
      {n.discount > 0 && (
        <div className="flex justify-between text-terracotta">
          <dt>
            {t("cart.discount")}
            {n.discountCode ? ` (${n.discountCode})` : ""}
          </dt>
          <dd>{formatMoney(-n.discount)}</dd>
        </div>
      )}
      {!!n.shippingDiscount && n.shippingDiscount > 0 && (
        <div className="flex justify-between text-terracotta">
          <dt>{t("cart.discount")} {n.discountCode ? `(${n.discountCode})` : ""}</dt>
          <dd>{formatMoney(-n.shippingDiscount)}</dd>
        </div>
      )}
      <div className="flex justify-between border-t border-forest/15 pt-3 text-base font-medium">
        <dt>{t("cart.total")}</dt>
        <dd>{formatMoney(n.total)}</dd>
      </div>
      <p className="text-right text-xs text-muted">{t("cart.vat", { rate: vatRate, amount: formatMoney(n.vat) })}</p>
    </dl>
  );
}
