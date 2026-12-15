// Pure cart / shipping / discount calculations. No browser APIs: unit-tested with node --test.
import type { CartItem, Country, DiscountCode, Product, Settings, Variant } from "./types";

export interface PricedLine {
  item: CartItem;
  product: Product;
  variant: Variant;
  unitPrice: number;
  lineTotal: number;
  discount: number; // discount allocated to this line
  available: number; // stock
  outOfStock: boolean;
  overStock: boolean;
}

export interface ParcelGroup {
  brandId: string;
  lines: PricedLine[];
  subtotal: number;
  shipping: number;
  shippingBeforeDiscount: number;
  freeShippingRemaining: number; // 0 if threshold reached
  discount: number;
}

export interface CartTotals {
  lines: PricedLine[];
  groups: ParcelGroup[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  shippingBeforeDiscount: number;
  freeShippingRemaining: number;
  discount: number; // item discount (percent codes)
  shippingDiscount: number; // value of FREESHIP
  total: number;
  vat: number;
  discountCode: DiscountCode | null;
  discountError: "invalid" | "not_applicable" | null;
}

export function mainFibreId(product: Product): string {
  return [...product.fibres].sort((a, b) => b.percentage - a.percentage)[0]?.fibreId ?? "";
}

export function findDiscount(code: string | null | undefined, settings: Settings): DiscountCode | null {
  if (!code) return null;
  const c = code.trim().toUpperCase();
  return settings.discountCodes.find((d) => d.code === c) ?? null;
}

export function vatIncluded(total: number, rate: number): number {
  return Math.round((total * rate) / (100 + rate));
}

export function shippingRate(country: Country, settings: Settings): number {
  return settings.shipping[country];
}

export function priceCart(
  items: CartItem[],
  products: Product[],
  settings: Settings,
  country: Country,
  discountCodeRaw: string | null,
): CartTotals {
  const byId = new Map(products.map((p) => [p.id, p]));
  const discountCode = findDiscount(discountCodeRaw, settings);
  let discountError: CartTotals["discountError"] = discountCodeRaw && !discountCode ? "invalid" : null;

  const lines: PricedLine[] = [];
  for (const item of items) {
    const product = byId.get(item.productId);
    const variant = product?.variants.find((v) => v.sku === item.sku);
    if (!product || !variant) continue;
    const unitPrice = product.price;
    lines.push({
      item,
      product,
      variant,
      unitPrice,
      lineTotal: unitPrice * item.qty,
      discount: 0,
      available: variant.stock,
      outOfStock: variant.stock <= 0,
      overStock: item.qty > variant.stock,
    });
  }

  // Percent discount, optionally limited to a fibre.
  if (discountCode?.type === "percent") {
    const eligible = lines.filter((l) => !discountCode.fibreId || mainFibreId(l.product) === discountCode.fibreId);
    if (eligible.length === 0 && lines.length > 0) discountError = "not_applicable";
    for (const l of eligible) l.discount = Math.round((l.lineTotal * discountCode.value) / 100);
  }

  const order: string[] = [];
  const groupsMap = new Map<string, PricedLine[]>();
  for (const l of lines) {
    if (!groupsMap.has(l.product.brandId)) {
      groupsMap.set(l.product.brandId, []);
      order.push(l.product.brandId);
    }
    groupsMap.get(l.product.brandId)!.push(l);
  }

  const rate = shippingRate(country, settings);
  const freeShippingCode = discountCode?.type === "free_shipping";
  const groups: ParcelGroup[] = order.map((brandId) => {
    const gl = groupsMap.get(brandId)!;
    const subtotal = gl.reduce((s, l) => s + l.lineTotal, 0);
    const discount = gl.reduce((s, l) => s + l.discount, 0);
    return {
      brandId,
      lines: gl,
      subtotal,
      discount,
      shippingBeforeDiscount: 0,
      shipping: 0,
      freeShippingRemaining: 0,
    };
  });

  // Consignment model: all brands ship together in one box from Zand & Zon's stock,
  // so shipping and the free-shipping threshold apply once to the entire basket.
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const discount = lines.reduce((s, l) => s + l.discount, 0);
  const reached = subtotal >= settings.shipping.freeThreshold;
  const shippingBeforeDiscount = lines.length === 0 || reached ? 0 : rate;
  const shipping = freeShippingCode ? 0 : shippingBeforeDiscount;
  const shippingDiscount = shippingBeforeDiscount - shipping;
  const freeShippingRemaining = lines.length === 0 || reached ? 0 : settings.shipping.freeThreshold - subtotal;
  const total = subtotal - discount + shipping;

  return {
    lines,
    groups,
    itemCount: lines.reduce((s, l) => s + l.item.qty, 0),
    subtotal,
    shipping,
    shippingBeforeDiscount,
    freeShippingRemaining,
    discount,
    shippingDiscount,
    total,
    vat: vatIncluded(total, settings.vatRate),
    discountCode: discountError === "invalid" ? null : discountCode,
    discountError,
  };
}

/** Refund for returned items: paid price minus the discount share of those units. */
export function refundFor(
  items: { unitPrice: number; qty: number; discount: number; returnQty: number }[],
): number {
  return items.reduce((s, i) => {
    if (i.returnQty <= 0) return s;
    const discountShare = Math.round((i.discount * i.returnQty) / i.qty);
    return s + i.unitPrice * i.returnQty - discountShare;
  }, 0);
}
