// Pure order logic: splitting a cart into parcels per brand, deriving order status,
// scheduling the demo clock and advancing parcel/return statuses over time.
import type {
  Address,
  AppNotification,
  Brand,
  Order,
  OrderItem,
  Parcel,
  ParcelEvent,
  ParcelStatus,
  PaymentMethod,
  ReturnRequest,
  ReturnStatus,
} from "./types";
import type { CartTotals } from "./pricing";

/** Demo clock: 1 real day = 1 demo minute. */
export const DEMO_DAY_MS = 60_000;

export type OrderStatus =
  | { kind: "processing" }
  | { kind: "shipped" }
  | { kind: "partially_delivered"; delivered: number; total: number }
  | { kind: "delivered" };

export function orderStatus(order: Pick<Order, "parcels">): OrderStatus {
  const total = order.parcels.length;
  const delivered = order.parcels.filter((p) => p.status === "delivered").length;
  if (total > 0 && delivered === total) return { kind: "delivered" };
  if (delivered > 0) return { kind: "partially_delivered", delivered, total };
  if (order.parcels.some((p) => p.status !== "awaiting_shipment")) return { kind: "shipped" };
  return { kind: "processing" };
}

const CARRIERS_NL = ["PostNL", "DHL", "DPD"];
const CARRIERS_BE = ["bpost", "DHL", "DPD"];

export function trackingNumberFor(carrier: string, rand: () => number): string {
  const digits = (n: number) => Array.from({ length: n }, () => Math.floor(rand() * 10)).join("");
  switch (carrier) {
    case "PostNL":
      return `3SZZN${digits(9)}`;
    case "DHL":
      return `JVGL${digits(10)}`;
    case "DPD":
      return `0${digits(13)}`;
    case "bpost":
      return `3232${digits(12)}`;
    default:
      return digits(12);
  }
}

const SORTING = ["Utrecht", "Nieuwegein", "Amsterdam", "Rotterdam", "Eindhoven", "Antwerp", "Brussels", "Ghent"];

/**
 * Plan parcel statuses on the demo clock. Each brand gets a slightly different schedule
 * (based on shippingDays and parcel index) so parcels do not arrive at the same time.
 */
export function scheduleParcel(
  brand: Brand,
  index: number,
  createdAt: number,
  city: string,
  country: "NL" | "BE",
  rand: () => number,
): ParcelEvent[] {
  const s = 1000;
  const shipped = 50 * s + index * 8 * s + Math.round(rand() * 10) * s;
  const transit = 110 * s + index * 6 * s + Math.round(rand() * 10) * s;
  const delivered = 170 * s + brand.shippingDays[1] * 18 * s + index * 20 * s;
  const out = delivered - 35 * s;
  const hub = country === "BE" ? (rand() > 0.5 ? "Antwerp" : "Brussels") : SORTING[Math.floor(rand() * 5)];
  return [
    { at: new Date(createdAt + shipped).toISOString(), status: "shipped", location: `depot|${brand.city}` },
    { at: new Date(createdAt + transit).toISOString(), status: "in_transit", location: `sorting|${hub}` },
    { at: new Date(createdAt + out).toISOString(), status: "out_for_delivery", location: `van|${city}` },
    { at: new Date(createdAt + delivered).toISOString(), status: "delivered", location: `door|${city}` },
  ];
}

export function estimatedDelivery(brand: Brand, createdAt: number): string {
  // Real-world estimate shown to the buyer (working days), not the accelerated demo clock.
  const d = new Date(createdAt);
  let added = 0;
  while (added < brand.shippingDays[1]) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) added++;
  }
  return d.toISOString();
}

export interface BuildOrderInput {
  totals: CartTotals;
  brands: Brand[];
  email: string;
  userId: string | null;
  address: Address;
  paymentMethod: PaymentMethod;
  now: number;
  rand: () => number;
  colourName?: (id: string) => string;
}

export function buildOrder(input: BuildOrderInput): Order {
  const { totals, brands, email, userId, address, paymentMethod, now, rand } = input;
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const id = `o-${now.toString(36)}-${Math.floor(rand() * 1e6).toString(36)}`;
  const number = `ZZ-${new Date(now).getFullYear()}-${String(10000 + Math.floor(rand() * 89999))}`;
  const createdAt = new Date(now).toISOString();

  const parcels: Parcel[] = totals.groups.map((g, index) => {
    const brand = brandById.get(g.brandId)!;
    const items: OrderItem[] = g.lines.map((l) => ({
      sku: l.variant.sku,
      productId: l.product.id,
      name: l.product.name,
      colour: l.variant.colour,
      size: l.variant.size,
      image: l.product.images[0],
      unitPrice: l.unitPrice,
      qty: l.item.qty,
      discount: l.discount,
    }));
    return {
      id: `${id}-p${index + 1}`,
      brandId: g.brandId,
      items,
      shippingCost: g.shipping,
      status: "awaiting_shipment",
      carrier: null,
      trackingNumber: null,
      events: [{ at: createdAt, status: "awaiting_shipment", location: `brand|${brand.name}` }],
      schedule: scheduleParcel(brand, index, now, address.city, address.country, rand),
      deliveredAt: null,
      estimatedDelivery: estimatedDelivery(brand, now),
    };
  });

  return {
    id,
    number,
    userId,
    guestEmail: userId ? null : email,
    email,
    createdAt,
    shippingAddress: address,
    paymentMethod,
    parcels,
    discountCode: totals.discountCode?.code ?? null,
    subtotal: totals.subtotal,
    shippingTotal: totals.shipping,
    discount: totals.discount,
    total: totals.total,
    vatIncluded: totals.vat,
  };
}

const STATUS_TEXT: Record<ParcelStatus, { en: string; nl: string }> = {
  awaiting_shipment: { en: "is being prepared", nl: "wordt klaargemaakt" },
  shipped: { en: "has been shipped", nl: "is verzonden" },
  in_transit: { en: "is in transit", nl: "is onderweg" },
  out_for_delivery: { en: "is out for delivery", nl: "wordt vandaag bezorgd" },
  delivered: { en: "has been delivered", nl: "is bezorgd" },
  delayed: { en: "is delayed", nl: "heeft vertraging" },
};

const RETURN_TEXT: Record<ReturnStatus, { en: string; nl: string }> = {
  requested: { en: "has been requested", nl: "is aangevraagd" },
  approved: { en: "has been approved", nl: "is goedgekeurd" },
  received: { en: "has been received by the brand", nl: "is ontvangen door het merk" },
  refunded: { en: "has been refunded", nl: "is terugbetaald" },
};

export interface AdvanceResult {
  orders: Order[];
  returns: ReturnRequest[];
  notifications: AppNotification[];
  changed: boolean;
}

/**
 * Move every scheduled event whose time has passed into the parcel timeline.
 * In connected mode (a brand dashboard shares storage), parcels wait in
 * "awaiting shipment" until the brand adds a tracking number.
 */
export function advance(
  orders: Order[],
  returns: ReturnRequest[],
  brands: Brand[],
  now: number,
  rand: () => number,
  connected = false,
): AdvanceResult {
  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const notifications: AppNotification[] = [];
  let changed = false;

  const nextOrders = orders.map((order) => {
    let orderChanged = false;
    const parcels = order.parcels.map((parcel) => {
      let p = parcel;
      if (connected && p.status === "awaiting_shipment") {
        if (!p.trackingNumber) return p;
        // Brand shipped via dashboard: re-plan the remaining statuses from now.
        const brand = brandById.get(p.brandId)!;
        const plan = scheduleParcel(brand, 0, now - 50_000, order.shippingAddress.city, order.shippingAddress.country, rand);
        p = { ...p, schedule: plan };
      }
      const due = p.schedule.filter((e) => new Date(e.at).getTime() <= now);
      if (due.length === 0) return p;
      const remaining = p.schedule.filter((e) => new Date(e.at).getTime() > now);
      const last = due[due.length - 1];
      let carrier = p.carrier;
      let trackingNumber = p.trackingNumber;
      if (!carrier && due.some((e) => e.status === "shipped")) {
        const list = order.shippingAddress.country === "BE" ? CARRIERS_BE : CARRIERS_NL;
        carrier = list[Math.floor(rand() * list.length)];
        trackingNumber = trackingNumber ?? trackingNumberFor(carrier, rand);
      }
      const deliveredEvent = due.find((e) => e.status === "delivered");
      orderChanged = true;
      for (const e of due) {
        const name = brandName.get(p.brandId) ?? "";
        notifications.push({
          id: `n-${p.id}-${e.status}-${e.at}`,
          at: e.at,
          title: {
            en: `Parcel from ${name} ${STATUS_TEXT[e.status].en}`,
            nl: `Pakket van ${name} ${STATUS_TEXT[e.status].nl}`,
          },
          body: { en: `Order ${order.number}`, nl: `Bestelling ${order.number}` },
          href: `/account/orders/${order.id}?parcel=${p.id}`,
          read: false,
          userId: order.userId,
        });
      }
      return {
        ...p,
        status: last.status,
        carrier,
        trackingNumber,
        events: [...p.events, ...due],
        schedule: remaining,
        deliveredAt: deliveredEvent ? deliveredEvent.at : p.deliveredAt,
      };
    });
    if (!orderChanged) return order;
    changed = true;
    return { ...order, parcels };
  });

  const orderById = new Map(nextOrders.map((o) => [o.id, o]));
  const nextReturns = returns.map((r) => {
    if (connected && r.status === "requested") return r;
    const due = r.schedule.filter((e) => new Date(e.at).getTime() <= now);
    if (due.length === 0) return r;
    changed = true;
    const order = orderById.get(r.orderId);
    for (const e of due) {
      notifications.push({
        id: `n-${r.id}-${e.status}`,
        at: e.at,
        title: { en: `Return ${r.number} ${RETURN_TEXT[e.status].en}`, nl: `Retour ${r.number} ${RETURN_TEXT[e.status].nl}` },
        body: { en: `Order ${order?.number ?? ""}`, nl: `Bestelling ${order?.number ?? ""}` },
        href: `/account/orders/${r.orderId}`,
        read: false,
        userId: order?.userId ?? null,
      });
    }
    return {
      ...r,
      status: due[due.length - 1].status,
      events: [...r.events, ...due],
      schedule: r.schedule.filter((e) => new Date(e.at).getTime() > now),
    };
  });

  return { orders: nextOrders, returns: nextReturns, notifications, changed };
}

export function scheduleReturn(now: number): { at: string; status: ReturnStatus }[] {
  return [
    { at: new Date(now + 60_000).toISOString(), status: "approved" },
    { at: new Date(now + 120_000).toISOString(), status: "received" },
    { at: new Date(now + 180_000).toISOString(), status: "refunded" },
  ];
}

/** Days left in the 14-day return window (real time). Negative/0 means expired. */
export function returnDaysLeft(deliveredAt: string | null, now: number, returnDays = 14): number {
  if (!deliveredAt) return 0;
  const end = new Date(deliveredAt).getTime() + returnDays * 86_400_000;
  return Math.ceil((end - now) / 86_400_000);
}

/** Quantity of an item still returnable (minus quantities in earlier returns). */
export function returnableQty(parcel: Parcel, sku: string, returns: ReturnRequest[]): number {
  const item = parcel.items.find((i) => i.sku === sku);
  if (!item) return 0;
  const already = returns
    .filter((r) => r.parcelId === parcel.id)
    .flatMap((r) => r.items)
    .filter((i) => i.sku === sku)
    .reduce((s, i) => s + i.qty, 0);
  return Math.max(0, item.qty - already);
}
