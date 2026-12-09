"use client";

import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatDate } from "@/lib/format";
import { A, Breadcrumbs, PageContainer } from "@/components/shop/common";
import { ProductListing } from "@/components/shop/ProductListing";
import { CertificateList } from "@/components/shop/Certificates";
import { PinIcon, ShieldIcon, TruckIcon } from "@/components/ui/icons";
import { NotFoundPage } from "./NotFoundPage";
import { PhotoCredit } from "@/components/shop/PhotoCredit";

export function BrandsPage() {
  useStoreVersion();
  const { t, tl, route, navigate } = useApp();
  const catalog = api.getCatalog();
  const fibre = route.query.get("fibre");
  const brands = catalog.brands.filter((b) => !fibre || b.mainFibres.includes(fibre));
  const fibresUsed = catalog.fibres.filter((f) => catalog.brands.some((b) => b.mainFibres.includes(f.id)));
  return (
    <PageContainer className="pt-6 md:pt-8">
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("brand.title") }]} />
      <h1 className="text-5xl md:text-6xl">{t("brand.title")}</h1>
      <p className="mt-3 max-w-2xl text-muted">{t("brand.intro")}</p>
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label={t("brand.filterByFibre")}>
        <span className="mr-1 text-sm text-muted">{t("brand.filterByFibre")}:</span>
        <button onClick={() => navigate("/brands", { replace: true })} aria-pressed={!fibre} className={`border px-3 py-1.5 text-sm ${!fibre ? "border-forest bg-forest text-linen" : "border-linen-300 bg-linen-50 hover:border-forest"}`}>
          {t("brand.all")}
        </button>
        {fibresUsed.map((f) => (
          <button key={f.id} onClick={() => navigate("/brands", { replace: true, query: { fibre: f.id } })} aria-pressed={fibre === f.id} className={`border px-3 py-1.5 text-sm ${fibre === f.id ? "border-forest bg-forest text-linen" : "border-linen-300 bg-linen-50 hover:border-forest"}`}>
            {tl(f.name)}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {brands.map((b) => (
          <A key={b.id} to={`/b/${b.slug}`} className="group block bg-linen-50">
            <div className="relative aspect-[16/9] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.heroImage} alt={b.heroPhoto?.alt ?? ""} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            </div>
            <div className="flex gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.logo} alt={`${b.name} logo`} className="relative z-10 -mt-10 h-16 w-16 shrink-0 shadow" />
              <div className="min-w-0">
                <p className="font-serif text-2xl group-hover:underline">{b.name}</p>
                <p className="text-xs text-muted">{b.city}, {t(`countries.${b.country}`)}</p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <p className="text-sm">{tl(b.tagline)}</p>
              <p className="mt-3 flex flex-wrap gap-1.5">
                {b.mainFibres.map((f) => (
                  <span key={f} className="bg-linen-200 px-2 py-0.5 text-xs">{tl(catalog.fibres.find((x) => x.id === f)?.name)}</span>
                ))}
              </p>
              <p className="mt-3 text-xs text-muted">{t("brand.products", { count: catalog.products.filter((p) => p.brandId === b.id).length })}</p>
            </div>
          </A>
        ))}
      </div>
    </PageContainer>
  );
}

export function BrandPage({ slug }: { slug: string }) {
  useStoreVersion();
  const { t, tl } = useApp();
  const catalog = api.getCatalog();
  const brand = catalog.brands.find((b) => b.slug === slug);
  if (!brand) return <NotFoundPage message={t("brand.notFound")} />;
  return (
    <div>
      <section className="relative">
        <div className="relative h-56 md:h-[380px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.heroImage} alt={brand.heroPhoto?.alt ?? ""} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest/60 to-transparent" />
          {brand.heroPhoto && <PhotoCredit credit={brand.heroPhoto} className="right-2 top-2" />}
        </div>
        <PageContainer className="relative -mt-20 md:-mt-24">
          <div className="flex flex-col gap-5 bg-linen p-5 md:flex-row md:items-end md:p-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brand.logo} alt={`${brand.name} logo`} className="h-24 w-24 shrink-0 shadow-md md:h-32 md:w-32" />
            <div className="flex-1">
              <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("brand.title"), to: "/brands" }, { label: brand.name }]} />
              <h1 className="text-5xl md:text-6xl">{brand.name}</h1>
              <p className="mt-1 font-serif text-xl italic text-forest-600">{tl(brand.tagline)}</p>
            </div>
            <div className="space-y-2 text-sm">
              <p className="inline-flex items-center gap-2 bg-forest px-3 py-2 text-linen">
                <ShieldIcon size={16} className="text-gold" /> {t("brand.verified")}
              </p>
              <p className="text-xs text-muted">{t("brand.verifiedSince", { date: formatDate(brand.verifiedSince) })}</p>
            </div>
          </div>
        </PageContainer>
      </section>

      <PageContainer className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <div>
            <h2 className="text-3xl">{t("brand.story")}</h2>
            <p className="mt-3 leading-relaxed">{tl(brand.story)}</p>
          </div>
          <div>
            <h2 className="text-3xl">{t("brand.production")}</h2>
            <p className="mt-3 leading-relaxed">{tl(brand.production)}</p>
          </div>
        </div>
        <aside className="space-y-6">
          <div className="card space-y-3 p-5 text-sm">
            <p className="flex items-start gap-2"><PinIcon size={18} className="mt-0.5 shrink-0 text-gold-700" /> {tl(brand.location)}</p>
            <p className="flex items-start gap-2"><TruckIcon size={18} className="mt-0.5 shrink-0 text-gold-700" /> {t("brand.shipping", { min: brand.shippingDays[0], max: brand.shippingDays[1] })}</p>
            <div>
              <p className="mb-2 font-medium">{t("brand.mainFibres")}</p>
              <div className="flex flex-wrap gap-1.5">
                {brand.mainFibres.map((f) => (
                  <A key={f} to={`/fibre/${f}`} className="bg-linen-200 px-2.5 py-1 text-xs hover:underline">{tl(catalog.fibres.find((x) => x.id === f)?.name)}</A>
                ))}
              </div>
            </div>
          </div>
          <div>
            <h2 className="mb-3 text-2xl">{t("brand.certificates")}</h2>
            <CertificateList certs={brand.certifications} />
          </div>
        </aside>
      </PageContainer>

      <PageContainer className="mt-14">
        <h2 className="mb-6 text-3xl md:text-4xl">{t("brand.collection")}</h2>
        <ProductListing query={{ brandId: brand.id }} hideFacets={["brand"]} />
      </PageContainer>
    </div>
  );
}
