"use client";

import { useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { activeFilterCount, EMPTY_FILTERS, facetCounts, filtersToParams, PAGE_SIZE, parseFilters, type FacetKey, type Filters, type SortKey } from "@/lib/filters";
import { Drawer } from "@/components/ui/Overlay";
import { ChevronDown, CloseIcon, FilterIcon, SearchIcon } from "@/components/ui/icons";
import { EmptyState, GridSkeleton, ProductGrid, useSimulatedLoading } from "./common";

const SORTS: SortKey[] = ["relevance", "newest", "price_asc", "price_desc"];

export function ProductListing({ query, hideFacets = [] }: { query: api.ProductQuery; hideFacets?: FacetKey[] }) {
  useStoreVersion();
  const { t, tl, route, navigate } = useApp();
  const filters = parseFilters(route.query);
  const [drawer, setDrawer] = useState(false);
  const catalog = api.getCatalog();
  const { base, results } = api.getProducts(query, filters);
  const facets = facetCounts(base, filters, catalog);
  const loading = useSimulatedLoading(route.path + JSON.stringify(query));

  const update = (next: Partial<Filters>, resetPage = true) => {
    const f = { ...filters, ...next, page: resetPage ? 1 : (next.page ?? filters.page) };
    navigate(route.path, { replace: true, query: filtersToParams(f, route.query) });
  };
  const toggle = (key: FacetKey, value: string) => {
    const list = filters[key];
    update({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] } as Partial<Filters>);
  };
  const clearAll = () => {
    const keep = new URLSearchParams();
    if (route.query.get("q")) keep.set("q", route.query.get("q")!);
    navigate(route.path, { replace: true, query: filtersToParams({ ...EMPTY_FILTERS, sort: filters.sort }, keep) });
  };

  const label = (key: FacetKey, value: string): string => {
    switch (key) {
      case "fibre":
        return tl(catalog.fibres.find((f) => f.id === value)?.name);
      case "brand":
        return catalog.brands.find((b) => b.id === value)?.name ?? value;
      case "colour":
        return tl(catalog.colours.find((c) => c.id === value)?.name);
      case "cert":
        return catalog.certifications.find((c) => c.id === value)?.name ?? value;
      case "cat":
        return tl(catalog.categories.find((c) => c.id === value)?.name);
      default:
        return value;
    }
  };

  const shown = results.slice(0, filters.page * PAGE_SIZE);
  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (filters.pure) chips.push({ key: "pure", label: t("plp.pure"), remove: () => update({ pure: false }) });
  (["fibre", "brand", "size", "colour", "cert", "cat"] as FacetKey[]).forEach((k) =>
    filters[k].forEach((v) => chips.push({ key: `${k}-${v}`, label: label(k, v), remove: () => toggle(k, v) })),
  );
  if (filters.min !== null || filters.max !== null)
    chips.push({
      key: "price",
      label: filters.min !== null && filters.max !== null ? t("plp.priceRange", { min: filters.min, max: filters.max }) : filters.min !== null ? t("plp.priceFrom", { min: filters.min }) : t("plp.priceTo", { max: filters.max! }),
      remove: () => update({ min: null, max: null }),
    });

  const panel = (
    <FilterPanel filters={filters} facets={facets} hide={hideFacets} toggle={toggle} update={update} label={label} />
  );
  const activeCount = activeFilterCount(filters);

  return (
    <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-10">
      <aside className="hidden lg:block" aria-label={t("plp.filters")}>
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-auto pb-8 pr-2">{panel}</div>
      </aside>
      <div>
        <div className="sticky top-14 z-30 -mx-4 mb-4 flex items-center gap-2 border-b border-linen-300 bg-linen/95 px-4 py-2 backdrop-blur md:top-[72px] md:-mx-8 md:px-8 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0">
          <button onClick={() => setDrawer(true)} className="btn btn-outline h-10 min-h-0 px-4 lg:hidden">
            <FilterIcon size={18} /> {t("plp.filter")} {activeCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-forest px-1 text-[10px] text-linen">{activeCount}</span>}
          </button>
          <p className="hidden text-sm text-muted lg:block" aria-live="polite">{t("plp.products", { count: results.length })}</p>
          <div className="flex-1" />
          <label className="relative flex items-center gap-2 text-sm">
            <span className="hidden text-muted sm:inline">{t("plp.sortBy")}</span>
            <select
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value as SortKey })}
              className="h-10 appearance-none border border-linen-300 bg-linen-50 pl-3 pr-9 text-sm focus:border-forest focus:outline-none"
              aria-label={t("plp.sortBy")}
            >
              {SORTS.map((s) => (
                <option key={s} value={s}>{t(`plp.sort_${s}`)}</option>
              ))}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3" />
          </label>
        </div>
        <p className="mb-3 text-sm text-muted lg:hidden" aria-live="polite">{t("plp.products", { count: results.length })}</p>

        {chips.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button key={c.key} onClick={c.remove} className="inline-flex items-center gap-1.5 border border-forest/20 bg-linen-50 px-3 py-1.5 text-xs hover:border-forest" aria-label={t("plp.removeFilter", { name: c.label })}>
                {c.label} <CloseIcon size={12} />
              </button>
            ))}
            <button onClick={clearAll} className="px-2 text-xs underline underline-offset-4">{t("plp.clearAll")}</button>
          </div>
        )}

        {loading ? (
          <GridSkeleton count={8} />
        ) : results.length === 0 ? (
          <EmptyState title={t("plp.noResults")} text={t("plp.noResultsText")} icon={<SearchIcon size={26} />}>
            {activeCount > 0 && <button className="btn btn-primary" onClick={clearAll}>{t("plp.resetFilters")}</button>}
          </EmptyState>
        ) : (
          <>
            <ProductGrid products={shown} />
            <div className="mt-12 flex flex-col items-center gap-3">
              <p className="text-sm text-muted">{t("plp.showing", { shown: shown.length, total: results.length })}</p>
              <div className="h-0.5 w-48 bg-linen-300">
                <div className="h-full bg-forest" style={{ width: `${(shown.length / results.length) * 100}%` }} />
              </div>
              {shown.length < results.length && (
                <button className="btn btn-outline mt-2" onClick={() => update({ page: filters.page + 1 }, false)}>
                  {t("plp.loadMore")}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        side="bottom"
        title={t("plp.filters")}
        closeLabel={t("plp.close")}
        footer={
          <div className="flex gap-3">
            <button className="btn btn-outline flex-1" onClick={clearAll}>{t("plp.clearAll")}</button>
            <button className="btn btn-primary flex-[2]" onClick={() => setDrawer(false)}>{t("plp.apply", { count: results.length })}</button>
          </div>
        }
      >
        <div className="px-5 pb-6">{panel}</div>
      </Drawer>
    </div>
  );
}

function FilterGroup({ title, children, defaultOpen = true, count = 0 }: { title: string; children: React.ReactNode; defaultOpen?: boolean; count?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-linen-300 py-4">
      <button className="flex w-full items-center justify-between text-left text-sm font-medium" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>
          {title}
          {count > 0 && <span className="ml-2 text-xs text-gold-700">({count})</span>}
        </span>
        <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function FilterPanel({
  filters,
  facets,
  hide,
  toggle,
  update,
  label,
}: {
  filters: Filters;
  facets: ReturnType<typeof facetCounts>;
  hide: FacetKey[];
  toggle: (k: FacetKey, v: string) => void;
  update: (f: Partial<Filters>) => void;
  label: (k: FacetKey, v: string) => string;
}) {
  const { t } = useApp();
  const catalog = api.getCatalog();
  const [min, setMin] = useState(filters.min?.toString() ?? "");
  const [max, setMax] = useState(filters.max?.toString() ?? "");

  const checkList = (key: FacetKey) => (
    <ul className="space-y-2">
      {facets[key].map((o) => {
        const id = `f-${key}-${o.value}`;
        const checked = filters[key].includes(o.value);
        return (
          <li key={o.value}>
            <label htmlFor={id} className={`flex cursor-pointer items-center gap-2.5 text-sm ${o.count === 0 && !checked ? "opacity-40" : ""}`}>
              <input id={id} type="checkbox" checked={checked} onChange={() => toggle(key, o.value)} className="h-4 w-4 accent-forest" />
              <span className="flex-1">{label(key, o.value)}</span>
              <span className="text-xs text-muted">{o.count}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div>
      <div className="border-b border-linen-300 pb-4">
        <label className="flex cursor-pointer items-start gap-3 bg-linen-50 p-3">
          <input type="checkbox" checked={filters.pure} onChange={(e) => update({ pure: e.target.checked })} className="mt-0.5 h-4 w-4 accent-forest" />
          <span>
            <span className="block text-sm font-medium">{t("plp.pure")}</span>
            <span className="block text-xs text-muted">{t("plp.pureHint")}</span>
          </span>
        </label>
      </div>
      {!hide.includes("fibre") && (
        <FilterGroup title={t("plp.fibre")} count={filters.fibre.length}>
          {checkList("fibre")}
        </FilterGroup>
      )}
      {!hide.includes("cat") && (
        <FilterGroup title={t("plp.cat")} count={filters.cat.length} defaultOpen={false}>
          {checkList("cat")}
        </FilterGroup>
      )}
      <FilterGroup title={t("plp.size")} count={filters.size.length}>
        <div className="flex flex-wrap gap-2">
          {facets.size.map((o) => {
            const on = filters.size.includes(o.value);
            return (
              <button
                key={o.value}
                onClick={() => toggle("size", o.value)}
                aria-pressed={on}
                disabled={o.count === 0 && !on}
                className={`h-10 min-w-12 border px-3 text-sm ${on ? "border-forest bg-forest text-linen" : "border-linen-300 bg-linen-50 hover:border-forest"} disabled:opacity-30`}
                title={`${o.count}`}
              >
                {o.value}
              </button>
            );
          })}
        </div>
      </FilterGroup>
      {!hide.includes("brand") && (
        <FilterGroup title={t("plp.brand")} count={filters.brand.length} defaultOpen={false}>
          {checkList("brand")}
        </FilterGroup>
      )}
      <FilterGroup title={t("plp.colour")} count={filters.colour.length} defaultOpen={false}>
        <div className="grid grid-cols-2 gap-2">
          {facets.colour.map((o) => {
            const c = catalog.colours.find((x) => x.id === o.value)!;
            const on = filters.colour.includes(o.value);
            return (
              <button key={o.value} onClick={() => toggle("colour", o.value)} aria-pressed={on} className={`flex items-center gap-2 border px-2 py-1.5 text-left text-xs ${on ? "border-forest" : "border-transparent hover:border-linen-300"}`}>
                <span className="h-5 w-5 shrink-0 rounded-full border border-forest/15" style={{ background: c.hex }} />
                <span className="flex-1">{label("colour", o.value)}</span>
                <span className="text-muted">{o.count}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>
      <FilterGroup title={t("plp.price")} count={filters.min !== null || filters.max !== null ? 1 : 0} defaultOpen={false}>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ min: min ? Number(min) : null, max: max ? Number(max) : null });
          }}
        >
          <label className="flex-1 text-xs">
            {t("plp.min")}
            <input type="number" inputMode="numeric" min={0} value={min} onChange={(e) => setMin(e.target.value)} className="field mt-1 min-h-10 py-2" />
          </label>
          <label className="flex-1 text-xs">
            {t("plp.max")}
            <input type="number" inputMode="numeric" min={0} value={max} onChange={(e) => setMax(e.target.value)} className="field mt-1 min-h-10 py-2" />
          </label>
          <button className="btn btn-primary h-10 min-h-0 px-3" aria-label={t("plp.price")}>→</button>
        </form>
      </FilterGroup>
      <FilterGroup title={t("plp.cert")} count={filters.cert.length} defaultOpen={false}>
        {checkList("cert")}
      </FilterGroup>
    </div>
  );
}
