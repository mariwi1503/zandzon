// Pure product list filtering, faceting and sorting. Filters round-trip through the URL.
import type { Catalog, Product } from "./types";
import { mainFibreId } from "./pricing.ts";

export type SortKey = "relevance" | "newest" | "price_asc" | "price_desc";

export interface Filters {
  fibre: string[];
  brand: string[];
  size: string[];
  colour: string[];
  cert: string[];
  cat: string[];
  pure: boolean; // only single-fibre (100%) products
  min: number | null; // euros
  max: number | null;
  sort: SortKey;
  page: number;
}

export const EMPTY_FILTERS: Filters = {
  fibre: [],
  brand: [],
  size: [],
  colour: [],
  cert: [],
  cat: [],
  pure: false,
  min: null,
  max: null,
  sort: "relevance",
  page: 1,
};

export const PAGE_SIZE = 24;

const LIST_KEYS = ["fibre", "brand", "size", "colour", "cert", "cat"] as const;
export type FacetKey = (typeof LIST_KEYS)[number];

export function parseFilters(params: URLSearchParams): Filters {
  const list = (k: string) => (params.get(k) ?? "").split(",").filter(Boolean);
  const num = (k: string) => {
    const v = params.get(k);
    if (v === null || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const sort = params.get("sort") as SortKey | null;
  return {
    fibre: list("fibre"),
    brand: list("brand"),
    size: list("size"),
    colour: list("colour"),
    cert: list("cert"),
    cat: list("cat"),
    pure: params.get("pure") === "1",
    min: num("min"),
    max: num("max"),
    sort: sort && ["relevance", "newest", "price_asc", "price_desc"].includes(sort) ? sort : "relevance",
    page: Math.max(1, Number(params.get("page")) || 1),
  };
}

export function filtersToParams(f: Filters, base?: URLSearchParams): URLSearchParams {
  const p = new URLSearchParams(base);
  for (const k of LIST_KEYS) {
    if (f[k].length) p.set(k, f[k].join(","));
    else p.delete(k);
  }
  if (f.pure) p.set("pure", "1");
  else p.delete("pure");
  if (f.min !== null) p.set("min", String(f.min));
  else p.delete("min");
  if (f.max !== null) p.set("max", String(f.max));
  else p.delete("max");
  if (f.sort !== "relevance") p.set("sort", f.sort);
  else p.delete("sort");
  if (f.page > 1) p.set("page", String(f.page));
  else p.delete("page");
  return p;
}

export function isSingleFibre(p: Product): boolean {
  return p.fibres.length === 1 && p.fibres[0].percentage === 100;
}

export function isSoldOut(p: Product): boolean {
  return p.variants.every((v) => v.stock <= 0);
}

export function isLowStock(p: Product): boolean {
  const total = p.variants.reduce((s, v) => s + v.stock, 0);
  return !isSoldOut(p) && total <= 8;
}

function matches(p: Product, f: Filters, skip?: FacetKey | "price"): boolean {
  if (skip !== "fibre" && f.fibre.length) {
    if (f.pure) {
      // With "100% single fibre", the selected fibre must be the only fibre.
      if (!(isSingleFibre(p) && f.fibre.includes(p.fibres[0].fibreId))) return false;
    } else if (!p.fibres.some((x) => f.fibre.includes(x.fibreId))) return false;
  }
  if (f.pure && !isSingleFibre(p)) return false;
  if (skip !== "brand" && f.brand.length && !f.brand.includes(p.brandId)) return false;
  if (skip !== "cat" && f.cat.length && !f.cat.includes(p.categoryId)) return false;
  if (skip !== "cert" && f.cert.length && !f.cert.some((c) => p.certifications.includes(c))) return false;
  if (skip !== "size" && f.size.length && !p.variants.some((v) => f.size.includes(v.size) && v.stock > 0)) return false;
  if (skip !== "colour" && f.colour.length && !p.colours.some((c) => f.colour.includes(c))) return false;
  if (skip !== "price") {
    if (f.min !== null && p.price < f.min * 100) return false;
    if (f.max !== null && p.price > f.max * 100) return false;
  }
  return true;
}

export function applyFilters(products: Product[], f: Filters): Product[] {
  return products.filter((p) => matches(p, f));
}

export function sortProducts(products: Product[], sort: SortKey, relevance?: Map<string, number>): Product[] {
  const list = [...products];
  // Sold-out products stay visible but move to the end.
  const soldOutLast = (a: Product, b: Product) => Number(isSoldOut(a)) - Number(isSoldOut(b));
  switch (sort) {
    case "newest":
      return list.sort((a, b) => soldOutLast(a, b) || b.createdAt.localeCompare(a.createdAt));
    case "price_asc":
      return list.sort((a, b) => soldOutLast(a, b) || a.price - b.price);
    case "price_desc":
      return list.sort((a, b) => soldOutLast(a, b) || b.price - a.price);
    default:
      return list.sort(
        (a, b) =>
          soldOutLast(a, b) ||
          (relevance ? (relevance.get(b.id) ?? 0) - (relevance.get(a.id) ?? 0) : 0) ||
          b.popularity - a.popularity,
      );
  }
}

export interface FacetOption {
  value: string;
  count: number;
}

/** Counts per option, applying every other active filter (standard faceting). */
export function facetCounts(products: Product[], f: Filters, catalog: Catalog): Record<FacetKey, FacetOption[]> {
  const count = (key: FacetKey, values: string[], has: (p: Product, v: string) => boolean): FacetOption[] => {
    const base = products.filter((p) => matches(p, f, key));
    return values
      .map((value) => ({ value, count: base.filter((p) => has(p, value)).length }))
      .filter((o) => o.count > 0 || f[key].includes(o.value));
  };
  const sizes = ["XS", "S", "M", "L", "XL", "XXL", "One size"];
  return {
    fibre: count("fibre", catalog.fibres.map((x) => x.id), (p, v) => (f.pure ? isSingleFibre(p) && p.fibres[0].fibreId === v : p.fibres.some((x) => x.fibreId === v))),
    brand: count("brand", catalog.brands.map((b) => b.id), (p, v) => p.brandId === v),
    size: count("size", sizes, (p, v) => p.variants.some((x) => x.size === v && x.stock > 0)),
    colour: count("colour", catalog.colours.map((c) => c.id), (p, v) => p.colours.includes(v)),
    cert: count("cert", catalog.certifications.map((c) => c.id), (p, v) => p.certifications.includes(v)),
    cat: count("cat", catalog.categories.map((c) => c.id), (p, v) => p.categoryId === v),
  };
}

export function activeFilterCount(f: Filters): number {
  return LIST_KEYS.reduce((s, k) => s + f[k].length, 0) + (f.pure ? 1 : 0) + (f.min !== null || f.max !== null ? 1 : 0);
}

/** Checkable claims computed from fibre data, never typed by hand. */
export function fibreClaims(p: Product, fibreNames: Map<string, { en: string; nl: string }>): { en: string; nl: string }[] {
  const claims: { en: string; nl: string }[] = [];
  if (isSingleFibre(p)) {
    const n = fibreNames.get(p.fibres[0].fibreId);
    if (n) claims.push({ en: `100% ${n.en.toLowerCase()}`, nl: `100% ${n.nl.toLowerCase()}` });
  }
  claims.push({ en: "Polyester-free", nl: "Polyestervrij" });
  claims.push({ en: "No synthetic fibres", nl: "Geen synthetische vezels" });
  if (p.fibres.every((f) => ["linen", "organic-cotton", "hemp", "ramie"].includes(f.fibreId)))
    claims.push({ en: "100% plant fibres", nl: "100% plantaardige vezels" });
  if (p.fibres.every((f) => ["wool", "merino", "cashmere", "alpaca", "silk"].includes(f.fibreId)))
    claims.push({ en: "100% animal fibres", nl: "100% dierlijke vezels" });
  return claims;
}

export { mainFibreId };
