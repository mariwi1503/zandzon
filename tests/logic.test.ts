// Unit tests for cart, shipping, discount, order splitting and search.
// Run: pnpm test  (node --test, TypeScript type stripping)
import { existsSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { priceCart, refundFor, vatIncluded } from "../lib/pricing.ts";
import { advance, buildOrder, orderStatus, returnDaysLeft } from "../lib/orders.ts";
import { searchProducts, suggest } from "../lib/search.ts";
import { applyFilters, EMPTY_FILTERS, filtersToParams, parseFilters } from "../lib/filters.ts";
import { formatMoney, formatDate } from "../lib/format.ts";
import type { Address, Catalog, Product, Settings } from "../lib/types.ts";

const load = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
const settings: Settings = load("settings.json");
const catalog: Catalog = {
  brands: load("brands.json"),
  products: load("products.json"),
  fibres: load("fibres.json"),
  categories: load("categories.json"),
  colours: load("colours.json"),
  certifications: load("certifications.json"),
};
const P = (id: string) => catalog.products.find((p) => p.id === id)!;
const sku = (p: Product) => p.variants.find((v) => v.stock > 3)!.sku;
const item = (id: string, qty = 1) => ({ productId: id, sku: sku(P(id)), qty });
let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const address: Address = { id: "a", name: "Emma de Vries", street: "Prinsengracht", houseNumber: "263", postcode: "1016 GV", city: "Amsterdam", country: "NL", isDefault: true };

test("money and dates use Dutch format", () => {
  assert.equal(formatMoney(8900), "€ 89,00");
  assert.equal(formatMoney(123450), "€ 1.234,50");
  assert.equal(formatDate("2026-12-06T12:00:00"), "6 dec. 2026");
});

test("data rules: fibres total 100%, no blocked fibres, prices in cents", () => {
  const blocked = new Set(catalog.fibres.filter((f) => f.rule === "blocked").map((f) => f.id));
  assert.equal(catalog.products.length, 60);
  for (const p of catalog.products) {
    assert.equal(p.fibres.reduce((s, f) => s + f.percentage, 0), 100, p.id);
    assert.ok(p.fibres.every((f) => !blocked.has(f.fibreId) && catalog.fibres.some((x) => x.id === f.fibreId)), p.id);
    assert.ok(Number.isInteger(p.price));
    assert.ok(p.images.length >= 1, p.id);
    for (const src of p.images) assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), `${p.id}: missing ${src}`);
  }
});

test("cart combines items from multiple brands into one box with unified shipping", () => {
  const t = priceCart([item("p-001"), item("p-008"), item("p-020"), item("p-003")], catalog.products, settings, "NL", null);
  assert.equal(t.lines.length, 4);
  assert.equal(t.groups.length, 3); // Linnenhuis, Atelier Wol (p-008), Boomwol
  assert.equal(t.shipping, 0); // combined subtotal >= € 75 free
  assert.equal(t.freeShippingRemaining, 0);
  assert.equal(t.total, t.subtotal + t.shipping);

  const small = priceCart([item("p-020")], catalog.products, settings, "NL", null);
  assert.equal(small.shipping, 495);
  assert.equal(small.freeShippingRemaining, 7500 - 3900);
});

test("Belgian shipping rate", () => {
  const t = priceCart([item("p-020")], catalog.products, settings, "BE", null);
  assert.equal(t.shipping, 695);
});

test("discount codes", () => {
  const items = [item("p-001"), item("p-020")];
  const w = priceCart(items, catalog.products, settings, "NL", "welcome10");
  assert.equal(w.discount, 890 + 390);
  assert.equal(w.shipping, 0); // combined subtotal € 128 >= € 75 free threshold
  assert.equal(w.total, 8900 + 3900 - 1280);
  const linen = priceCart(items, catalog.products, settings, "NL", "LINEN15");
  assert.equal(linen.discount, 1335); // only the linen shirt
  const free = priceCart([item("p-020")], catalog.products, settings, "NL", "FREESHIP");
  assert.equal(free.shipping, 0);
  assert.equal(free.shippingDiscount, 495);
  const bad = priceCart(items, catalog.products, settings, "NL", "NOPE");
  assert.equal(bad.discountError, "invalid");
  assert.equal(bad.discount, 0);
  const na = priceCart([item("p-020")], catalog.products, settings, "NL", "LINEN15");
  assert.equal(na.discountError, "not_applicable");
});

test("VAT 21% included", () => {
  assert.equal(vatIncluded(12100, 21), 2100);
});

test("order packs multi-brand items into one box; status derives from parcel", () => {
  const totals = priceCart([item("p-001"), item("p-008"), item("p-020")], catalog.products, settings, "NL", "WELCOME10");
  const now = Date.UTC(2026, 11, 6, 12);
  const order = buildOrder({ totals, brands: catalog.brands, email: "a@b.nl", userId: null, address, paymentMethod: "ideal", now, rand });
  assert.equal(order.parcels.length, 1);
  assert.equal(order.parcels[0].items.length, 3);
  assert.equal(new Set(order.parcels[0].items.map((i) => i.brandId)).size, 3);
  assert.equal(order.total, totals.total);
  assert.equal(order.parcels[0].shippingCost, order.shippingTotal);
  assert.deepEqual(orderStatus(order), { kind: "processing" });

  // After ~90s: shipped. After 10 min: delivered.
  const a = advance([order], [], catalog.brands, now + 90_000, rand);
  assert.equal(orderStatus(a.orders[0]).kind, "shipped");
  assert.ok(a.orders[0].parcels[0].trackingNumber && a.orders[0].parcels[0].carrier);
  assert.ok(a.notifications.length > 0);
  const done = advance([order], [], catalog.brands, now + 600_000, rand);
  assert.equal(orderStatus(done.orders[0]).kind, "delivered");
});

test("connected mode waits for tracking number", () => {
  const totals = priceCart([item("p-001")], catalog.products, settings, "NL", null);
  const now = Date.now();
  const order = buildOrder({ totals, brands: catalog.brands, email: "a@b.nl", userId: null, address, paymentMethod: "ideal", now, rand });
  const r = advance([order], [], catalog.brands, now + 600_000, rand, true);
  assert.equal(r.orders[0].parcels[0].status, "awaiting_shipment");
});

test("refund and return window", () => {
  assert.equal(refundFor([{ unitPrice: 8900, qty: 2, discount: 1780, returnQty: 1 }]), 8900 - 890);
  const now = Date.now();
  assert.equal(returnDaysLeft(new Date(now - 3 * 86_400_000).toISOString(), now), 11);
  assert.ok(returnDaysLeft(new Date(now - 20 * 86_400_000).toISOString(), now) <= 0);
});

test("search in EN and NL, typo tolerant", () => {
  const en = searchProducts("linen shirt", catalog).map((r) => r.product.id);
  const nl = searchProducts("linnen overhemd", catalog).map((r) => r.product.id);
  assert.ok(en.includes("p-001") && en.includes("p-031"));
  assert.ok(nl.includes("p-001") && nl.includes("p-031"));
  assert.ok(!en.some((id) => P(id).categoryId === "skirts"));
  const typo = searchProducts("lnen", catalog).map((r) => r.product.id);
  assert.ok(typo.includes("p-001"));
  const s = suggest("LINEN", catalog);
  assert.ok(s.products.length <= 5 && s.fibres[0].id === "linen");
  assert.equal(suggest("l", catalog).products.length, 0);
});

test("filters: 100% single fibre, size, URL round-trip", () => {
  const f = { ...EMPTY_FILTERS, fibre: ["linen"], pure: true, size: ["M"] };
  const res = applyFilters(catalog.products, f);
  assert.ok(res.length > 0);
  assert.ok(res.every((p) => p.fibres.length === 1 && p.fibres[0].fibreId === "linen"));
  assert.ok(res.every((p) => p.variants.some((v) => v.size === "M" && v.stock > 0)));
  const back = parseFilters(filtersToParams({ ...f, sort: "price_asc", min: 50 }));
  assert.deepEqual(back.fibre, ["linen"]);
  assert.equal(back.pure, true);
  assert.equal(back.sort, "price_asc");
  assert.equal(back.min, 50);
});
