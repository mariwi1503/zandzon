// Builds the initial demo state from the JSON files in /data.
// Emma's order history is generated relative to "now" so the demo always looks current.
import brands from "@/data/brands.json";
import products from "@/data/products.json";
import fibres from "@/data/fibres.json";
import categories from "@/data/categories.json";
import colours from "@/data/colours.json";
import certifications from "@/data/certifications.json";
import settingsJson from "@/data/settings.json";
import usersJson from "@/data/users.json";
import type { Address, Catalog, Order, ParcelEvent, ReturnRequest, Settings, User } from "./types";
import { priceCart } from "./pricing";
import { buildOrder } from "./orders";

export interface SeedState {
  catalog: Catalog;
  settings: Settings;
  users: User[];
  orders: Order[];
  returns: ReturnRequest[];
  wishlists: Record<string, string[]>;
}

const DAY = 86_400_000;

function seededRand(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

export function buildSeed(now = Date.now()): SeedState {
  const catalog = { brands, products, fibres, categories, colours, certifications } as unknown as Catalog;
  const settings = settingsJson as Settings;
  const users = (usersJson as { users: User[] }).users.map((u) => ({ ...u, createdAt: new Date(now - 200 * DAY).toISOString() }));
  const emma = users[0];
  const home: Address = emma.addresses.find((a) => a.isDefault)!;
  const rand = seededRand(42);
  const iso = (t: number) => new Date(t).toISOString();

  const make = (skus: { sku: string; qty?: number }[], createdAt: number, payment: Order["paymentMethod"], code: string | null = null) => {
    const items = skus.map(({ sku, qty }) => ({ sku, productId: sku.split("-").slice(0, 2).join("-"), qty: qty ?? 1 }));
    const totals = priceCart(items, catalog.products, settings, home.country, code);
    return buildOrder({ totals, brands: catalog.brands, email: emma.email, userId: emma.id, address: home, paymentMethod: payment, now: createdAt, rand });
  };

  const timeline = (createdAt: number, steps: [ParcelEvent["status"], number, string][]): ParcelEvent[] =>
    steps.map(([status, t, location]) => ({ status, at: iso(createdAt + t), location }));

  // Order 1: delivered 3 days ago, can be returned right away.
  const o1Created = now - 6 * DAY;
  const o1 = make([{ sku: "p-001-white-s" }, { sku: "p-005-oat-s" }, { sku: "p-020-white-s", qty: 2 }], o1Created, "ideal", "WELCOME10");
  o1.number = "ZZ-2026-10482";
  o1.parcels = o1.parcels.map((p, i) => {
    const delivered = o1Created + (2.5 + i * 0.6) * DAY;
    const brand = catalog.brands.find((b) => b.id === p.brandId)!;
    return {
      ...p,
      status: "delivered",
      carrier: i === 0 ? "PostNL" : "DHL",
      trackingNumber: i === 0 ? "3SZZN482019374" : "JVGL0938471625",
      events: timeline(o1Created, [
        ["awaiting_shipment", 0, `brand|${brand.name}`],
        ["shipped", 0.6 * DAY, `depot|${brand.city}`],
        ["in_transit", 1.2 * DAY, "sorting|Nieuwegein"],
        ["out_for_delivery", delivered - o1Created - 0.3 * DAY, "van|Amsterdam"],
        ["delivered", delivered - o1Created, "door|Amsterdam"],
      ]),
      schedule: [],
      deliveredAt: iso(delivered),
    };
  });

  // Order 2: on its way. One parcel delivered, one delayed, one in transit.
  const o2Created = now - 3 * DAY;
  const o2 = make([{ sku: "p-007-oat-m" }, { sku: "p-013-ecru-s" }, { sku: "p-018-oat-one-size" }], o2Created, "klarna");
  o2.number = "ZZ-2026-11307";
  o2.parcels = o2.parcels.map((p) => {
    const brand = catalog.brands.find((b) => b.id === p.brandId)!;
    if (p.brandId === "b-atelier-wol") {
      const delivered = now - 1 * DAY;
      return {
        ...p,
        status: "delivered",
        carrier: "PostNL",
        trackingNumber: "3SZZN771204583",
        events: timeline(o2Created, [
          ["awaiting_shipment", 0, `brand|${brand.name}`],
          ["shipped", 0.5 * DAY, `depot|${brand.city}`],
          ["in_transit", 1.1 * DAY, "sorting|Utrecht"],
          ["out_for_delivery", 1.7 * DAY, "van|Amsterdam"],
          ["delivered", delivered - o2Created, "door|Amsterdam"],
        ]),
        schedule: [],
        deliveredAt: iso(delivered),
      };
    }
    if (p.brandId === "b-seda-lisboa") {
      return {
        ...p,
        status: "delayed",
        carrier: "DHL",
        trackingNumber: "JVGL5520193847",
        events: timeline(o2Created, [
          ["awaiting_shipment", 0, `brand|${brand.name}`],
          ["shipped", 0.8 * DAY, `depot|${brand.city}`],
          ["in_transit", 1.6 * DAY, "sorting|Utrecht"],
          ["delayed", 2.4 * DAY, "delay|Utrecht"],
        ]),
        schedule: [
          { status: "in_transit", at: iso(now + 150_000), location: "sorting|Amsterdam" },
          { status: "out_for_delivery", at: iso(now + 270_000), location: "van|Amsterdam" },
          { status: "delivered", at: iso(now + 360_000), location: "door|Amsterdam" },
        ],
        deliveredAt: null,
      };
    }
    return {
      ...p,
      status: "in_transit",
      carrier: "DPD",
      trackingNumber: "05212938475610",
      events: timeline(o2Created, [
        ["awaiting_shipment", 0, `brand|${brand.name}`],
        ["shipped", 1.2 * DAY, `depot|${brand.city}`],
        ["in_transit", 2.1 * DAY, "sorting|Eindhoven"],
      ]),
      schedule: [
        { status: "out_for_delivery", at: iso(now + 90_000), location: "van|Amsterdam" },
        { status: "delivered", at: iso(now + 200_000), location: "door|Amsterdam" },
      ],
      deliveredAt: null,
    };
  });

  // Order 3: delivered long ago; return period has ended.
  const o3Created = now - 48 * DAY;
  const o3 = make([{ sku: "p-010-olive-m" }, { sku: "p-029-rust-one-size" }], o3Created, "card");
  o3.number = "ZZ-2026-07215";
  o3.parcels = o3.parcels.map((p, i) => {
    const brand = catalog.brands.find((b) => b.id === p.brandId)!;
    const delivered = o3Created + (3 + i) * DAY;
    return {
      ...p,
      status: "delivered",
      carrier: i === 0 ? "PostNL" : "DHL",
      trackingNumber: i === 0 ? "3SZZN119283746" : "JVGL7781029384",
      events: timeline(o3Created, [
        ["awaiting_shipment", 0, `brand|${brand.name}`],
        ["shipped", 1 * DAY, `depot|${brand.city}`],
        ["in_transit", 2 * DAY, "sorting|Rotterdam"],
        ["out_for_delivery", delivered - o3Created - 0.3 * DAY, "van|Amsterdam"],
        ["delivered", delivered - o3Created, "door|Amsterdam"],
      ]),
      schedule: [],
      deliveredAt: iso(delivered),
    };
  });

  return {
    catalog,
    settings,
    users,
    orders: [o2, o1, o3],
    returns: [],
    wishlists: { [emma.id]: ["p-014", "p-017", "p-024"] },
  };
}
