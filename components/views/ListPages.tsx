"use client";

import { useEffect } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { searchBrands, searchFibres } from "@/lib/search";
import { A, Breadcrumbs, PageContainer } from "@/components/shop/common";
import { ProductListing } from "@/components/shop/ProductListing";
import { NotFoundPage } from "./NotFoundPage";
import type { Gender } from "@/lib/types";

export function CategoryPage({ gender, category, isNew }: { gender?: Gender; category?: string; isNew?: boolean }) {
  useStoreVersion();
  const { t, tl } = useApp();
  const catalog = api.getCatalog();
  const cat = category ? catalog.categories.find((c) => c.id === category) : undefined;
  if (category && !cat) return <NotFoundPage />;
  const title = isNew ? t("nav.newIn") : cat ? tl(cat.name) : gender ? t(`common.${gender}`) : "";
  const subcats = gender ? catalog.categories.filter((c) => catalog.products.some((p) => p.gender === gender && p.categoryId === c.id)) : [];

  return (
    <PageContainer className="pt-6 md:pt-8">
      <Breadcrumbs
        items={[
          { label: t("common.home"), to: "/" },
          ...(gender ? [{ label: t(`common.${gender}`), to: cat ? `/${gender}` : undefined }] : []),
          ...(cat ? [{ label: tl(cat.name) }] : []),
          ...(isNew ? [{ label: t("nav.newIn") }] : []),
        ]}
      />
      <h1 className="text-4xl md:text-5xl">
        {gender && cat ? `${tl(cat.name)} · ${t(`common.${gender}`)}` : title}
      </h1>
      {gender && (
        <nav className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" aria-label={t("nav.categories")}>
          <A to={`/${gender}`} className={`shrink-0 border px-3.5 py-2 text-sm ${!cat ? "border-forest bg-forest text-linen" : "border-linen-300 bg-linen-50 hover:border-forest"}`}>
            {gender === "women" ? t("nav.allWomen") : t("nav.allMen")}
          </A>
          {subcats.map((c) => (
            <A key={c.id} to={`/${gender}/${c.id}`} className={`shrink-0 border px-3.5 py-2 text-sm ${cat?.id === c.id ? "border-forest bg-forest text-linen" : "border-linen-300 bg-linen-50 hover:border-forest"}`}>
              {tl(c.name)}
            </A>
          ))}
        </nav>
      )}
      <div className="mt-8">
        <ProductListing query={{ gender, category, isNew }} hideFacets={category ? ["cat"] : []} />
      </div>
    </PageContainer>
  );
}

export function SearchPage() {
  useStoreVersion();
  const { t, tl, route } = useApp();
  const q = route.query.get("q") ?? "";
  const catalog = api.getCatalog();
  useEffect(() => {
    if (q.trim().length >= 2) api.addRecentSearch(q);
  }, [q]);
  const brands = q.length >= 2 ? searchBrands(q, catalog.brands).slice(0, 3) : [];
  const fibres = q.length >= 2 ? searchFibres(q, catalog.fibres).slice(0, 3) : [];
  return (
    <PageContainer className="pt-6 md:pt-8">
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("search.label") }]} />
      <h1 className="text-4xl md:text-5xl">{q ? t("search.resultsFor", { q }) : t("search.label")}</h1>
      {q.trim().length < 2 ? (
        <p className="mt-6 text-muted">{t("search.empty")}</p>
      ) : (
        <>
          {(brands.length > 0 || fibres.length > 0) && (
            <div className="mt-5 flex flex-wrap gap-2">
              {brands.map((b) => (
                <A key={b.id} to={`/b/${b.slug}`} className="inline-flex items-center gap-2 border border-linen-300 bg-linen-50 py-1 pl-1 pr-3 text-sm hover:border-forest">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.logo} alt="" className="h-7 w-7" /> {b.name}
                </A>
              ))}
              {fibres.map((f) => (
                <A key={f.id} to={`/fibre/${f.id}`} className="inline-flex items-center gap-2 border border-linen-300 bg-linen-50 py-1 pl-1 pr-3 text-sm hover:border-forest">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.image} alt="" className="h-7 w-7 object-cover" /> {tl(f.name)}
                </A>
              ))}
            </div>
          )}
          <div className="mt-8">
            <ProductListing query={{ q }} />
          </div>
        </>
      )}
    </PageContainer>
  );
}
