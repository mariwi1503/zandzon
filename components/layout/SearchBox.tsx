"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { buildProductIndex, suggest } from "@/lib/search";
import { formatMoney } from "@/lib/format";
import { navigate as goHref } from "@/lib/router";
import { ClockIcon, CloseIcon, SearchIcon } from "@/components/ui/icons";

export function SearchBox({ autoFocus = false, compact = false, onDone }: { autoFocus?: boolean; compact?: boolean; onDone?: () => void }) {
  useStoreVersion();
  const { t, tl, href, navigate, route } = useApp();
  const [q, setQ] = useState(route.path === "/search" ? (route.query.get("q") ?? "") : "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const catalog = api.getCatalog();
  const index = useMemo(() => buildProductIndex(catalog), [catalog]);
  const s = useMemo(() => suggest(q, catalog, index), [q, catalog, index]);
  const recent = api.getPrefs().recentSearches;

  // Reset the field when leaving the search page.
  const [prevPath, setPrevPath] = useState(route.path);
  if (prevPath !== route.path) {
    setPrevPath(route.path);
    setOpen(false);
    if (route.path !== "/search") setQ("");
  }

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const showRecent = q.trim().length < 2;
  type Option = { key: string; href: string; label: string };
  const options: Option[] = showRecent
    ? recent.map((r) => ({ key: `r-${r}`, href: href("/search", { q: r }), label: r }))
    : [
        ...s.products.map((p) => ({ key: p.id, href: href(`/p/${p.slug}`), label: tl(p.name) })),
        ...s.brands.map((b) => ({ key: b.id, href: href(`/b/${b.slug}`), label: b.name })),
        ...s.fibres.map((f) => ({ key: f.id, href: href(`/fibre/${f.id}`), label: tl(f.name) })),
      ];

  const go = (query: string) => {
    const v = query.trim();
    if (!v) return;
    api.addRecentSearch(v);
    setOpen(false);
    inputRef.current?.blur();
    onDone?.();
    navigate("/search", { query: { q: v } });
  };

  const pick = (o: Option) => {
    if (!showRecent) api.addRecentSearch(q);
    setOpen(false);
    onDone?.();
    goHref(o.href);
  };

  const brandName = (id: string) => catalog.brands.find((b) => b.id === id)?.name;
  let idx = -1;
  const optProps = (o: Option) => {
    idx++;
    const i = idx;
    return {
      id: `${listId}-${i}`,
      role: "option" as const,
      "aria-selected": active === i,
      onMouseDown: (e: React.MouseEvent) => {
        e.preventDefault();
        pick(o);
      },
      className: `flex w-full items-center gap-3 px-4 py-2 text-left text-sm ${active === i ? "bg-linen-200" : "hover:bg-linen-200"}`,
    };
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && options[active]) pick(options[active]);
          else go(q);
        }}
      >
        <label htmlFor={`${listId}-input`} className="sr-only">
          {t("search.label")}
        </label>
        <div className={`flex items-center border border-linen-300 bg-white/75 transition-colors hover:border-forest/40 focus-within:border-forest focus-within:bg-linen-50 ${compact ? "h-9" : "h-10 md:h-11"}`}>
          <SearchIcon className="ml-3 shrink-0 text-muted" size={18} />
          <input
            ref={inputRef}
            id={`${listId}-input`}
            type="search"
            autoFocus={autoFocus}
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            value={q}
            placeholder={t("search.placeholder")}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(true);
                setActive((a) => Math.min(options.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(-1, a - 1));
              } else if (e.key === "Escape") setOpen(false);
            }}
            className="h-full w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted/80 [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" onClick={() => { setQ(""); inputRef.current?.focus(); }} className="mr-2 p-1 text-muted hover:text-forest" aria-label={t("search.clear")}>
              <CloseIcon size={16} />
            </button>
          )}
        </div>
      </form>

      {open && (showRecent ? recent.length > 0 : true) && (
        <div id={listId} role="listbox" aria-label={t("search.label")} className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[70vh] overflow-auto border border-linen-300 bg-linen-50 py-2 shadow-xl">
          {showRecent ? (
            <>
              <div className="flex items-center justify-between px-4 pb-1 pt-1">
                <p className="eyebrow">{t("search.recent")}</p>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); api.removeRecentSearch(); }} className="text-xs underline">
                  {t("search.clear")}
                </button>
              </div>
              {recent.map((r, i) => (
                <div key={r} className="flex items-center">
                  <button type="button" {...optProps(options[i])}>
                    <ClockIcon size={16} className="text-muted" />
                    {r}
                  </button>
                  <button type="button" onMouseDown={(e) => { e.preventDefault(); api.removeRecentSearch(r); }} className="px-3 py-2 text-muted hover:text-forest" aria-label={t("search.remove", { q: r })}>
                    <CloseIcon size={14} />
                  </button>
                </div>
              ))}
            </>
          ) : options.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">{t("search.noSuggestions")}</p>
          ) : (
            <>
              {s.products.length > 0 && <p className="eyebrow px-4 pb-1 pt-1">{t("search.products")}</p>}
              {s.products.map((p, i) => (
                <button type="button" key={p.id} {...optProps(options[i])}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0]} alt="" className="h-12 w-10 shrink-0 object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{tl(p.name)}</span>
                    <span className="block text-xs text-muted">{brandName(p.brandId)} · {formatMoney(p.price)}</span>
                  </span>
                </button>
              ))}
              {s.brands.length > 0 && <p className="eyebrow px-4 pb-1 pt-3">{t("search.brands")}</p>}
              {s.brands.map((b, i) => (
                <button type="button" key={b.id} {...optProps(options[s.products.length + i])}>
                  {b.name}
                </button>
              ))}
              {s.fibres.length > 0 && <p className="eyebrow px-4 pb-1 pt-3">{t("search.fibres")}</p>}
              {s.fibres.map((f, i) => (
                <button type="button" key={f.id} {...optProps(options[s.products.length + s.brands.length + i])}>
                  {tl(f.name)}
                </button>
              ))}
              <button type="button" onMouseDown={(e) => { e.preventDefault(); go(q); }} className="mt-1 w-full border-t border-linen-300 px-4 pt-3 text-left text-sm font-medium underline underline-offset-4">
                {t("search.seeAll", { q })}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
