// Pure, typo-tolerant search over products, brands and fibres in EN and NL.
import type { Brand, Catalog, Fibre, Product } from "./types";

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " ")
    .replace(/[^a-z0-9%\- ]+/g, " ");
}

export function tokenize(s: string): string[] {
  return normalize(s)
    .split(/[\s\-]+/)
    .filter((t) => t.length >= 2 && !STOP.has(t));
}

const STOP = new Set(["and", "en", "the", "de", "het", "van", "for", "voor", "met", "with", "of"]);

export function levenshtein(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let diagonal = prev[0];
    prev[0] = i;
    let rowMin = prev[0];
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = tmp;
      if (prev[j] < rowMin) rowMin = prev[j];
    }
    if (rowMin > max) return max + 1;
  }
  return prev[b.length];
}

/** Score how well one query token matches one index token (0 = no match). */
export function tokenScore(q: string, t: string): number {
  if (q === t) return 10;
  if (t.startsWith(q) && q.length >= 2) return 7;
  if (q.length >= 4 && t.startsWith(q.slice(0, -1)) && q.length - 1 >= 3) return 4;
  const max = q.length >= 7 ? 2 : q.length >= 4 ? 1 : 0;
  if (max === 0) return 0;
  // Compare against the prefix of the same length too, so "lnen" matches "linnen".
  const d = Math.min(levenshtein(q, t, max), t.length > q.length ? levenshtein(q, t.slice(0, q.length + 1), max) : max + 1);
  return d <= max ? 5 - d * 1.5 : 0;
}

interface IndexEntry {
  tokens: string[];
  weights: number[];
}

function addText(entry: IndexEntry, text: string | string[], weight: number) {
  for (const s of Array.isArray(text) ? text : [text]) {
    for (const tok of tokenize(s)) {
      entry.tokens.push(tok);
      entry.weights.push(weight);
    }
  }
}

export function buildProductIndex(catalog: Catalog): Map<string, IndexEntry> {
  const brands = new Map(catalog.brands.map((b) => [b.id, b]));
  const fibres = new Map(catalog.fibres.map((f) => [f.id, f]));
  const cats = new Map(catalog.categories.map((c) => [c.id, c]));
  const colours = new Map(catalog.colours.map((c) => [c.id, c]));
  const index = new Map<string, IndexEntry>();
  for (const p of catalog.products) {
    const e: IndexEntry = { tokens: [], weights: [] };
    addText(e, [p.name.en, p.name.nl], 3);
    addText(e, brands.get(p.brandId)?.name ?? "", 2);
    for (const f of p.fibres) {
      const fib = fibres.get(f.fibreId);
      if (fib) addText(e, [fib.name.en, fib.name.nl, ...fib.synonyms], f.percentage >= 50 ? 2.5 : 1.2);
    }
    const cat = cats.get(p.categoryId);
    if (cat) addText(e, [cat.name.en, cat.name.nl, ...cat.synonyms], 2);
    addText(e, p.gender === "women" ? ["women", "dames", "vrouwen"] : ["men", "heren", "mannen"], 1);
    for (const c of p.colours) {
      const col = colours.get(c);
      if (col) addText(e, [col.name.en, col.name.nl], 1);
    }
    index.set(p.id, e);
  }
  return index;
}

/** Every query token must match somewhere (AND). Returns products sorted by relevance. */
export function searchProducts(query: string, catalog: Catalog, index = buildProductIndex(catalog)): { product: Product; score: number }[] {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];
  // If a token has an exact or prefix match somewhere, don't use fuzzy matches for it
  // (so "shirt" does not also find "skirt").
  const strict = qTokens.map((q) => {
    for (const e of index.values()) for (const t of e.tokens) if (tokenScore(q, t) >= 7) return true;
    return false;
  });
  const results: { product: Product; score: number }[] = [];
  for (const p of catalog.products) {
    const e = index.get(p.id);
    if (!e) continue;
    let total = 0;
    let ok = true;
    for (let qi = 0; qi < qTokens.length; qi++) {
      const q = qTokens[qi];
      let best = 0;
      for (let i = 0; i < e.tokens.length; i++) {
        const raw = tokenScore(q, e.tokens[i]);
        if (strict[qi] && raw < 7) continue;
        const s = raw * e.weights[i];
        if (s > best) best = s;
      }
      if (best === 0) {
        ok = false;
        break;
      }
      total += best;
    }
    if (ok) results.push({ product: p, score: total + p.popularity / 1000 });
  }
  return results.sort((a, b) => b.score - a.score);
}

function matchAny(query: string, texts: string[]): number {
  const qTokens = tokenize(query);
  if (!qTokens.length) return 0;
  const tTokens = texts.flatMap(tokenize);
  let total = 0;
  for (const q of qTokens) {
    let best = 0;
    for (const t of tTokens) best = Math.max(best, tokenScore(q, t));
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

export function searchBrands(query: string, brands: Brand[]): Brand[] {
  return brands
    .map((b) => ({ b, s: matchAny(query, [b.name]) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.b);
}

export function searchFibres(query: string, fibres: Fibre[]): Fibre[] {
  return fibres
    .map((f) => ({ f, s: Math.max(...tokenize(query).map((q) => Math.max(0, ...[f.name.en, f.name.nl, ...f.synonyms].flatMap(tokenize).map((t) => tokenScore(q, t))))) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.f);
}

export interface Suggestions {
  products: Product[];
  brands: Brand[];
  fibres: Fibre[];
}

export function suggest(query: string, catalog: Catalog, index?: Map<string, IndexEntry>): Suggestions {
  if (normalize(query).trim().length < 2) return { products: [], brands: [], fibres: [] };
  return {
    products: searchProducts(query, catalog, index).slice(0, 5).map((r) => r.product),
    brands: searchBrands(query, catalog.brands).slice(0, 3),
    fibres: searchFibres(query, catalog.fibres).slice(0, 3),
  };
}
