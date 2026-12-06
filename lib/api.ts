// Domain API on top of store.ts. Same shape as the future backend API
// (getProducts(filters), createOrder(cart), ...), so only this file changes later.
"use client";

import * as store from "./store";
import type {
  Address,
  AppNotification,
  Cart,
  CartItem,
  Catalog,
  Country,
  Lang,
  Order,
  PaymentMethod,
  Prefs,
  Product,
  ReturnReason,
  ReturnRequest,
  Settings,
  User,
} from "./types";
import { priceCart, refundFor, type CartTotals } from "./pricing";
import { advance, buildOrder, scheduleReturn } from "./orders";
import { applyFilters, sortProducts, type Filters } from "./filters";
import { searchProducts } from "./search";

const DEFAULT_PREFS: Prefs = {
  language: "en",
  country: "NL",
  cookieConsent: null,
  recentSearches: [],
  recentlyViewed: [],
  newsletterEmails: [],
};

// ---------------------------------------------------------------- seed / reset
export async function ensureSeeded(force = false) {
  const v = store.read<string | null>("version", null);
  if (!force && v === store.SCHEMA_VERSION && store.read<Catalog | null>("catalog", null)) return;
  const keepLang = store.read<Prefs>("prefs", DEFAULT_PREFS).language;
  store.clearAll();
  const { buildSeed } = await import("./seed");
  const seed = buildSeed();
  store.write("catalog", seed.catalog, true);
  store.write("settings", seed.settings, true);
  store.write("users", seed.users, true);
  store.write("orders", seed.orders, true);
  store.write("returns", seed.returns, true);
  store.write("notifications", [], true);
  store.write("cart", { items: [], discountCode: null } satisfies Cart, true);
  store.write("prefs", { ...DEFAULT_PREFS, language: force ? keepLang : DEFAULT_PREFS.language }, true);
  for (const [uid, ids] of Object.entries(seed.wishlists)) store.write(`wishlist:${uid}`, ids, true);
  store.write("version", store.SCHEMA_VERSION, true);
  store.emit();
}

export async function resetDemo() {
  await ensureSeeded(true);
}

// ---------------------------------------------------------------- catalog
export function getCatalog(): Catalog {
  return store.read<Catalog>("catalog", { brands: [], products: [], fibres: [], categories: [], colours: [], certifications: [] });
}

export function getSettings(): Settings {
  return store.read<Settings>("settings", {
    shipping: { NL: 495, BE: 695, freeThreshold: 7500 },
    vatRate: 21,
    returnDays: 14,
    commissionRate: 20,
    discountCodes: [],
  });
}

export function getProduct(idOrSlug: string): Product | undefined {
  return getCatalog().products.find((p) => p.slug === idOrSlug || p.id === idOrSlug);
}

export interface ProductQuery {
  gender?: "women" | "men";
  category?: string;
  fibre?: string;
  brandId?: string;
  q?: string;
  isNew?: boolean;
}

/** Products for a list page: base scope + user filters, sorted. Returns the scoped base set too (for facets). */
export function getProducts(query: ProductQuery, filters: Filters): { base: Product[]; results: Product[] } {
  const catalog = getCatalog();
  let base = catalog.products;
  let relevance: Map<string, number> | undefined;
  if (query.q) {
    const res = searchProducts(query.q, catalog);
    relevance = new Map(res.map((r) => [r.product.id, r.score]));
    base = res.map((r) => r.product);
  }
  if (query.gender) base = base.filter((p) => p.gender === query.gender);
  if (query.category) base = base.filter((p) => p.categoryId === query.category);
  if (query.fibre) base = base.filter((p) => p.fibres.some((f) => f.fibreId === query.fibre));
  if (query.brandId) base = base.filter((p) => p.brandId === query.brandId);
  if (query.isNew) base = base.filter((p) => p.isNew);
  const results = sortProducts(applyFilters(base, filters), filters.sort, relevance);
  return { base, results };
}

// ---------------------------------------------------------------- prefs
export function getPrefs(): Prefs {
  return { ...DEFAULT_PREFS, ...store.read<Partial<Prefs>>("prefs", {}) };
}

export function setPrefs(patch: Partial<Prefs>) {
  store.write("prefs", { ...getPrefs(), ...patch });
}

export function setCountry(country: Country) {
  setPrefs({ country });
}

export function addRecentSearch(q: string) {
  const t = q.trim();
  if (!t) return;
  const list = [t, ...getPrefs().recentSearches.filter((s) => s.toLowerCase() !== t.toLowerCase())].slice(0, 5);
  setPrefs({ recentSearches: list });
}

export function removeRecentSearch(q?: string) {
  setPrefs({ recentSearches: q ? getPrefs().recentSearches.filter((s) => s !== q) : [] });
}

export function addRecentlyViewed(productId: string) {
  const list = [productId, ...getPrefs().recentlyViewed.filter((id) => id !== productId)].slice(0, 8);
  store.write("prefs", { ...getPrefs(), recentlyViewed: list }, true); // silent: avoids re-render loops on PDP
}

export function subscribeNewsletter(email: string) {
  const list = getPrefs().newsletterEmails;
  if (!list.includes(email)) setPrefs({ newsletterEmails: [...list, email] });
}

// ---------------------------------------------------------------- session / users
export function getUsers(): User[] {
  return store.read<User[]>("users", []);
}

export function currentUser(): User | null {
  const id = store.read<string | null>("session", null);
  if (!id) return null;
  return getUsers().find((u) => u.id === id) ?? null;
}

function saveUser(user: User) {
  store.write("users", getUsers().map((u) => (u.id === user.id ? user : u)));
}

const wishKey = (uid: string | null) => `wishlist:${uid ?? "guest"}`;

function mergeOnLogin(user: User) {
  // Wishlist: merge guest list into account, no duplicates.
  const guest = store.read<string[]>(wishKey(null), []);
  const mine = store.read<string[]>(wishKey(user.id), []);
  store.write(wishKey(user.id), [...new Set([...mine, ...guest])], true);
  store.write(wishKey(null), [], true);
  // Cart: merge the account's saved cart into the active cart.
  const saved = store.read<Cart | null>(`cart:${user.id}`, null);
  if (saved) {
    const cart = getCart();
    const items = [...cart.items];
    for (const it of saved.items) {
      const existing = items.find((i) => i.sku === it.sku);
      if (existing) existing.qty = Math.max(existing.qty, it.qty);
      else items.push(it);
    }
    store.write("cart", { items, discountCode: cart.discountCode ?? saved.discountCode }, true);
    store.remove(`cart:${user.id}`);
  }
}

export function login(email: string, password: string): User | null {
  const user = getUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password);
  if (!user) return null;
  mergeOnLogin(user);
  store.write("session", user.id);
  return user;
}

export function loginDemo(): User {
  return login("emma@example.com", "demo1234")!;
}

export function logout() {
  const user = currentUser();
  if (user) {
    store.write(`cart:${user.id}`, getCart(), true);
    store.write("cart", { items: [], discountCode: null }, true);
  }
  store.write("session", null);
}

export function register(data: { email: string; password: string; firstName: string; lastName: string; newsletter: boolean; language: Lang }): User | "exists" {
  const email = data.email.trim().toLowerCase();
  if (getUsers().some((u) => u.email.toLowerCase() === email)) return "exists";
  const user: User = {
    id: `u-${Date.now().toString(36)}`,
    email,
    password: data.password,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    phone: "",
    language: data.language,
    newsletter: data.newsletter,
    addresses: [],
    createdAt: new Date().toISOString(),
  };
  store.write("users", [...getUsers(), user], true);
  mergeOnLogin(user);
  store.write("session", user.id);
  return user;
}

export function updateProfile(patch: Partial<Pick<User, "firstName" | "lastName" | "email" | "phone" | "language" | "newsletter">>): "exists" | User {
  const user = currentUser();
  if (!user) throw new Error("Not logged in");
  if (patch.email && patch.email.toLowerCase() !== user.email.toLowerCase() && getUsers().some((u) => u.email.toLowerCase() === patch.email!.toLowerCase()))
    return "exists";
  const next = { ...user, ...patch };
  saveUser(next);
  return next;
}

export function saveAddress(address: Address) {
  const user = currentUser();
  if (!user) return;
  const id = address.id || `a-${Date.now().toString(36)}`;
  const entry = { ...address, id };
  let list = user.addresses.some((a) => a.id === id) ? user.addresses.map((a) => (a.id === id ? entry : a)) : [...user.addresses, entry];
  if (entry.isDefault) list = list.map((a) => ({ ...a, isDefault: a.id === id }));
  if (!list.some((a) => a.isDefault)) list = list.map((a, i) => ({ ...a, isDefault: i === 0 }));
  saveUser({ ...user, addresses: list });
}

export function deleteAddress(id: string) {
  const user = currentUser();
  if (!user) return;
  let list = user.addresses.filter((a) => a.id !== id);
  if (list.length && !list.some((a) => a.isDefault)) list = list.map((a, i) => ({ ...a, isDefault: i === 0 }));
  saveUser({ ...user, addresses: list });
}

export function setDefaultAddress(id: string) {
  const user = currentUser();
  if (!user) return;
  saveUser({ ...user, addresses: user.addresses.map((a) => ({ ...a, isDefault: a.id === id })) });
}

export function exportMyData(): string {
  const user = currentUser();
  if (!user) return "{}";
  const { password: _pw, ...profile } = user;
  void _pw;
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      profile,
      wishlist: getWishlist(),
      orders: getOrders(),
      returns: getReturns().filter((r) => getOrders().some((o) => o.id === r.orderId)),
      notifications: getNotifications(),
    },
    null,
    2,
  );
}

export function deleteAccount() {
  const user = currentUser();
  if (!user) return;
  store.write("orders", store.read<Order[]>("orders", []).map((o) => (o.userId === user.id ? { ...o, userId: null, guestEmail: "deleted@anonymous" } : o)), true);
  store.write("users", getUsers().filter((u) => u.id !== user.id), true);
  store.remove(wishKey(user.id));
  store.write("session", null);
}

// ---------------------------------------------------------------- wishlist
export function getWishlist(): string[] {
  return store.read<string[]>(wishKey(currentUser()?.id ?? null), []);
}

export function toggleWishlist(productId: string): boolean {
  const key = wishKey(currentUser()?.id ?? null);
  const list = store.read<string[]>(key, []);
  const has = list.includes(productId);
  store.write(key, has ? list.filter((id) => id !== productId) : [productId, ...list]);
  return !has;
}

// ---------------------------------------------------------------- cart
export function getCart(): Cart {
  return store.read<Cart>("cart", { items: [], discountCode: null });
}

function saveCart(cart: Cart) {
  store.write("cart", cart);
}

export function addToCart(productId: string, sku: string, qty = 1): { ok: boolean; reason?: "stock" } {
  const product = getProduct(productId);
  const variant = product?.variants.find((v) => v.sku === sku);
  if (!product || !variant || variant.stock <= 0) return { ok: false, reason: "stock" };
  const cart = getCart();
  const existing = cart.items.find((i) => i.sku === sku);
  const nextQty = Math.min(variant.stock, (existing?.qty ?? 0) + qty);
  if (existing && existing.qty >= variant.stock) return { ok: false, reason: "stock" };
  const items: CartItem[] = existing
    ? cart.items.map((i) => (i.sku === sku ? { ...i, qty: nextQty } : i))
    : [...cart.items, { sku, productId, qty: nextQty }];
  saveCart({ ...cart, items });
  return { ok: true };
}

export function setCartQty(sku: string, qty: number) {
  const cart = getCart();
  const item = cart.items.find((i) => i.sku === sku);
  if (!item) return;
  const stock = getProduct(item.productId)?.variants.find((v) => v.sku === sku)?.stock ?? 0;
  const q = Math.max(1, Math.min(qty, Math.max(stock, 1)));
  saveCart({ ...cart, items: cart.items.map((i) => (i.sku === sku ? { ...i, qty: q } : i)) });
}

export function changeCartVariant(oldSku: string, newSku: string) {
  const cart = getCart();
  const item = cart.items.find((i) => i.sku === oldSku);
  if (!item || oldSku === newSku) return;
  const stock = getProduct(item.productId)?.variants.find((v) => v.sku === newSku)?.stock ?? 0;
  const other = cart.items.find((i) => i.sku === newSku);
  let items = cart.items.filter((i) => i.sku !== oldSku);
  if (other) items = items.map((i) => (i.sku === newSku ? { ...i, qty: Math.min(stock, i.qty + item.qty) } : i));
  else {
    const idx = cart.items.findIndex((i) => i.sku === oldSku);
    items.splice(idx, 0, { ...item, sku: newSku, qty: Math.max(1, Math.min(item.qty, stock)) });
  }
  saveCart({ ...cart, items });
}

export function removeFromCart(sku: string) {
  const cart = getCart();
  saveCart({ ...cart, items: cart.items.filter((i) => i.sku !== sku) });
}

export function applyDiscountCode(code: string | null): CartTotals["discountError"] {
  const cart = getCart();
  const value = code ? code.trim().toUpperCase() : null;
  const totals = priceCart(cart.items, getCatalog().products, getSettings(), getPrefs().country, value);
  if (value && totals.discountError === "invalid") return "invalid";
  saveCart({ ...cart, discountCode: value });
  return totals.discountError;
}

export function getCartTotals(country?: Country): CartTotals {
  const cart = getCart();
  return priceCart(cart.items, getCatalog().products, getSettings(), country ?? getPrefs().country, cart.discountCode);
}

// ---------------------------------------------------------------- checkout / orders
export interface CheckoutDraft {
  email: string;
  address: Address;
  paymentMethod: PaymentMethod;
  saveAddress?: boolean;
}

export function getCheckoutDraft(): CheckoutDraft | null {
  return store.read<CheckoutDraft | null>("checkout", null);
}

export function saveCheckoutDraft(draft: CheckoutDraft | null) {
  store.write("checkout", draft, true);
}

export function createOrder(draft: CheckoutDraft): Order | { error: "empty" | "stock" } {
  const catalog = getCatalog();
  const totals = getCartTotals(draft.address.country);
  if (totals.groups.length === 0) return { error: "empty" };
  if (totals.groups.some((g) => g.lines.some((l) => l.overStock || l.outOfStock))) return { error: "stock" };
  const user = currentUser();
  const order = buildOrder({
    totals,
    brands: catalog.brands,
    email: user?.email ?? draft.email,
    userId: user?.id ?? null,
    address: draft.address,
    paymentMethod: draft.paymentMethod,
    now: Date.now(),
    rand: Math.random,
  });
  // Decrease stock.
  const qtyBySku = new Map<string, number>();
  for (const g of totals.groups) for (const l of g.lines) qtyBySku.set(l.variant.sku, l.item.qty);
  const products = catalog.products.map((p) =>
    p.variants.some((v) => qtyBySku.has(v.sku))
      ? { ...p, variants: p.variants.map((v) => (qtyBySku.has(v.sku) ? { ...v, stock: Math.max(0, v.stock - qtyBySku.get(v.sku)!) } : v)) }
      : p,
  );
  store.write("catalog", { ...catalog, products }, true);
  store.write("orders", [order, ...store.read<Order[]>("orders", [])], true);
  if (user && draft.saveAddress && !user.addresses.some((a) => a.postcode === draft.address.postcode && a.houseNumber === draft.address.houseNumber)) {
    saveAddress({ ...draft.address, id: "", isDefault: user.addresses.length === 0 });
  }
  store.write("cart", { items: [], discountCode: null }, true);
  saveCheckoutDraft(null);
  // Remember guest orders on this device so the success page and tracking work.
  if (!user) store.write("guestOrders", [order.id, ...store.read<string[]>("guestOrders", [])], true);
  store.emit();
  return order;
}

export function getAllOrders(): Order[] {
  return store.read<Order[]>("orders", []);
}

export function getOrders(): Order[] {
  const user = currentUser();
  if (!user) return [];
  return getAllOrders()
    .filter((o) => o.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Order visible to the current visitor: own order, or guest order placed on this device / looked up by email. */
export function getOrder(id: string): Order | undefined {
  const order = getAllOrders().find((o) => o.id === id);
  if (!order) return undefined;
  const user = currentUser();
  if (order.userId && order.userId === user?.id) return order;
  if (!order.userId) {
    const mine = store.read<string[]>("guestOrders", []);
    const tracked = store.read<string[]>("trackedOrders", []);
    if (mine.includes(order.id) || tracked.includes(order.id)) return order;
  }
  return undefined;
}

export function trackGuestOrder(number: string, email: string): Order | undefined {
  const order = getAllOrders().find(
    (o) => o.number.toLowerCase() === number.trim().toLowerCase() && o.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (order) store.write("trackedOrders", [...new Set([order.id, ...store.read<string[]>("trackedOrders", [])])], true);
  return order;
}

// ---------------------------------------------------------------- returns
export function getReturns(): ReturnRequest[] {
  return store.read<ReturnRequest[]>("returns", []);
}

export function createReturn(input: {
  orderId: string;
  parcelId: string;
  items: { sku: string; qty: number }[];
  reason: ReturnReason;
  note: string;
  method: ReturnRequest["method"];
}): ReturnRequest {
  const order = getAllOrders().find((o) => o.id === input.orderId)!;
  const parcel = order.parcels.find((p) => p.id === input.parcelId)!;
  const refund = refundFor(
    parcel.items.map((i) => ({ ...i, returnQty: input.items.find((x) => x.sku === i.sku)?.qty ?? 0 })),
  );
  const now = Date.now();
  const r: ReturnRequest = {
    id: `r-${now.toString(36)}`,
    number: `R-${order.number.slice(-5)}-${getReturns().filter((x) => x.orderId === order.id).length + 1}`,
    ...input,
    items: input.items.filter((i) => i.qty > 0),
    status: "requested",
    refundAmount: refund,
    createdAt: new Date(now).toISOString(),
    events: [{ at: new Date(now).toISOString(), status: "requested" }],
    schedule: scheduleReturn(now),
  };
  store.write("returns", [r, ...getReturns()]);
  return r;
}

// ---------------------------------------------------------------- notifications
export function getNotifications(): AppNotification[] {
  const user = currentUser();
  const guestOrders = new Set([...store.read<string[]>("guestOrders", []), ...store.read<string[]>("trackedOrders", [])]);
  return store
    .read<AppNotification[]>("notifications", [])
    .filter((n) => (user ? n.userId === user.id : n.userId === null && [...guestOrders].some((id) => n.href.includes(id))))
    .sort((a, b) => b.at.localeCompare(a.at));
}

export function markNotificationsRead() {
  const mine = new Set(getNotifications().map((n) => n.id));
  store.write("notifications", store.read<AppNotification[]>("notifications", []).map((n) => (mine.has(n.id) ? { ...n, read: true } : n)));
}

// ---------------------------------------------------------------- demo clock
/** Advance parcel and return statuses. Called every couple of seconds by the app. */
export function tick() {
  const orders = store.read<Order[]>("orders", []);
  const returns = getReturns();
  const connected = store.read<boolean>("connected", false) === true;
  const res = advance(orders, returns, getCatalog().brands, Date.now(), Math.random, connected);
  if (!res.changed) return;
  const existing = store.read<AppNotification[]>("notifications", []);
  const ids = new Set(existing.map((n) => n.id));
  const fresh = res.notifications.filter((n) => !ids.has(n.id));
  store.write("orders", res.orders, true);
  store.write("returns", res.returns, true);
  store.write("notifications", [...fresh, ...existing].slice(0, 100), true);
  store.emit();
  return fresh;
}
