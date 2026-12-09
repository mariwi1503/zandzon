"use client";

import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { A, Carousel, PageContainer, Price, primaryFibreLabel, SectionHeader, useFibreName } from "@/components/shop/common";
import { ArrowRight, ArrowUpRight, ShieldIcon } from "@/components/ui/icons";
import { isSoldOut } from "@/lib/filters";

const HERO_CREDIT = {
  photographer: "YASU SHOTS",
  photo: "https://unsplash.com/photos/woman-in-white-long-sleeve-dress-wearing-black-sunglasses-_y6hMz1pJC0",
};

export function ValueBar() {
  const { t } = useApp();
  const items = [
    { title: t("values.natural"), text: t("values.naturalText") },
    { title: t("values.verified"), text: t("values.verifiedText") },
    { title: t("values.basket"), text: t("values.basketText") },
    { title: t("values.returns"), text: t("values.returnsText") },
  ];
  return (
    <div className="border-b border-linen-300 bg-linen-50">
      <PageContainer>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-4 py-5 lg:grid-cols-4 lg:gap-0 lg:py-6">
          {items.map((it, i) => (
            <li key={it.title} className="flex items-baseline gap-3 lg:justify-center lg:border-l lg:border-linen-300 lg:px-4 lg:first:border-l-0">
              <span className="font-serif text-lg text-gold-700">{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{it.title}</span>
                <span className="mt-0.5 hidden text-xs leading-relaxed text-muted md:block">{it.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </PageContainer>
    </div>
  );
}

export function HomePage() {
  useStoreVersion();
  const { t, tl } = useApp();
  const catalog = api.getCatalog();
  const settings = api.getSettings();
  const shopFibres = ["linen", "organic-cotton", "wool", "hemp", "silk", "cashmere"].map((id) => catalog.fibres.find((f) => f.id === id)!).filter(Boolean);
  const quickCats = ["dresses", "shirts", "knitwear", "trousers", "outerwear"].map((id) => catalog.categories.find((c) => c.id === id)).filter((c): c is NonNullable<typeof c> => !!c);
  const featured = catalog.brands.filter((b) => b.featured).slice(0, 6);
  const newIn = [...catalog.products].filter((p) => p.isNew && !isSoldOut(p)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  const best = [...catalog.products].filter((p) => !isSoldOut(p)).sort((a, b) => b.popularity - a.popularity).slice(0, 10);
  const recent = api.getPrefs().recentlyViewed.map((id) => catalog.products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
  const womenImg = catalog.products.find((p) => p.id === "p-003")?.images[0];
  const menImg = catalog.products.find((p) => p.id === "p-031")?.images[0];
  const linenFibre = catalog.fibres.find((f) => f.id === "linen");
  const linenCode = settings.discountCodes.find((d) => d.fibreId === "linen" && d.type === "percent");
  const linenPhoto = catalog.products.find((p) => p.id === "p-001");
  const heroProduct = catalog.products.find((p) => p.id === "p-026");
  const heroProductBrand = heroProduct ? catalog.brands.find((b) => b.id === heroProduct.brandId) : undefined;
  const fibreName = useFibreName();
  const linenEligible = catalog.products.filter((p) => [...p.fibres].sort((a, b) => b.percentage - a.percentage)[0]?.fibreId === "linen").length;
  const count = (id: string) => catalog.products.filter((p) => p.fibres.some((f) => f.fibreId === id)).length;
  const catCount = (id: string) => catalog.products.filter((p) => p.categoryId === id).length;

  return (
    <div>
      {/* Hero: Option 2 — Full-bleed atmospheric photo seamlessly blended into forest with a shoppable product card. */}
      <section className="relative isolate overflow-hidden bg-forest text-linen">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/products/p-026-2.jpg"
          alt={t("home.heroImageAlt")}
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_22%] md:left-auto md:w-[64%] md:object-[center_20%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(31_42_36/0.94)_0%,rgb(31_42_36/0.78)_62%,rgb(31_42_36/0.45)_100%)] md:bg-[linear-gradient(90deg,rgb(31_42_36)_0%,rgb(31_42_36)_36%,rgb(31_42_36/0.86)_48%,rgb(31_42_36/0.22)_72%,rgb(31_42_36/0.05)_100%)]"
        />
        <div className="mx-auto flex min-h-[500px] max-w-[1440px] flex-col justify-between gap-8 px-4 py-12 md:min-h-[580px] md:flex-row md:items-end md:px-8 md:py-16 lg:min-h-[650px] xl:px-12">
          <div className="max-w-[560px] md:self-center">
            <p className="eyebrow !text-gold">{t("home.heroKicker")}</p>
            <h1 className="mb-5 mt-5 text-[3.2rem] leading-[0.95] tracking-[-0.02em] text-linen md:text-[5.2rem] xl:text-[6.2rem]">
              {t("home.heroTitleA")}
              <br />
              <em className="font-medium text-[#e7cba0]">{t("home.heroTitleB")}</em>
            </h1>
            <p className="mb-7 max-w-[430px] text-sm leading-[1.85] text-linen/85 md:text-base">{t("home.heroText")}</p>
            <div className="flex flex-wrap items-center gap-3">
              <A to="/women" className="btn border-linen bg-linen text-xs font-semibold uppercase tracking-[0.15em] text-forest hover:bg-linen-50">
                {t("home.heroCtaWomen")} <ArrowUpRight size={14} />
              </A>
              <A to="/men" className="btn border-linen/80 bg-forest/35 text-xs font-semibold uppercase tracking-[0.15em] text-linen backdrop-blur-sm hover:border-linen hover:bg-linen/15">
                {t("home.heroCtaMen")}
              </A>
              <A to="/new" className="px-2 py-2 text-xs font-medium uppercase tracking-[0.14em] text-linen/90 underline underline-offset-4 hover:text-gold">
                {t("nav.newIn")}
              </A>
            </div>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-linen/20 pt-5">
              <div className="flex flex-col-reverse gap-1">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-linen/75">{t("home.factBrands")}</dt>
                <dd className="font-serif text-2xl leading-none text-[#e7cba0] md:text-3xl">{catalog.brands.length}</dd>
              </div>
              <div className="flex flex-col-reverse gap-1">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-linen/75">{t("home.factGarments")}</dt>
                <dd className="font-serif text-2xl leading-none text-[#e7cba0] md:text-3xl">{catalog.products.length}</dd>
              </div>
              <div className="flex flex-col-reverse gap-1">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-linen/75">{t("home.factSynthetic")}</dt>
                <dd className="font-serif text-2xl leading-none text-[#e7cba0] md:text-3xl">0%</dd>
              </div>
            </dl>
          </div>

          {heroProduct && (
            <A
              to={`/p/${heroProduct.slug}`}
              className="group flex w-full max-w-sm items-center gap-3.5 border-t-2 border-gold bg-linen-50/95 p-3 text-forest shadow-2xl backdrop-blur transition hover:bg-linen-50 md:mb-2 md:w-80 md:shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroProduct.images[1] ?? heroProduct.images[0]} alt="" className="h-20 w-16 shrink-0 object-cover object-top transition duration-500 group-hover:scale-105 md:h-24 md:w-20" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{heroProductBrand?.name}</p>
                <p className="mt-0.5 truncate font-serif text-lg leading-snug">{tl(heroProduct.name)}</p>
                <Price price={heroProduct.price} compareAt={heroProduct.compareAtPrice} className="mt-0.5 text-sm font-medium" />
                <p className="mt-1 truncate text-[11px] text-gold-700">{primaryFibreLabel(heroProduct, fibreName)}</p>
              </div>
              <ArrowUpRight size={16} className="shrink-0 self-start text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
            </A>
          )}
        </div>
        <a
          href={`${HERO_CREDIT.photo}?utm_source=zand_en_zon&utm_medium=referral`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2.5 right-4 text-[10px] text-linen/70 [text-shadow:0_1px_2px_rgb(0_0_0/0.6)] hover:underline"
        >
          {t("pdp.photoBy")}: {HERO_CREDIT.photographer} {t("pdp.photoOn")} Unsplash
        </a>
      </section>

      <ValueBar />

      {/* Categories: Gender entry + quick category bar */}
      <section className="py-14 md:py-20">
        <PageContainer>
          <SectionHeader title={t("home.categoryTitle")} />
          <div className="grid gap-3 md:grid-cols-2 md:gap-5">
            {([
              ["women", womenImg, ["dresses", "shirts", "knitwear", "trousers"], t("home.heroCtaWomen")],
              ["men", menImg, ["shirts", "knitwear", "trousers", "outerwear"], t("home.heroCtaMen")],
            ] as const).map(([g, img, cats, ctaLabel]) => (
              <div key={g} className="group relative overflow-hidden bg-linen-200">
                <A to={`/${g}`} className="block" aria-label={ctaLabel}>
                  <div className="aspect-[4/3] md:aspect-[5/4]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" loading="lazy" className="h-full w-full object-cover object-[center_25%] transition duration-700 group-hover:scale-105" />
                  </div>
                  <span className="absolute inset-0 bg-gradient-to-t from-forest/80 via-forest/20 to-transparent" />
                </A>
                {/* Title, CTA cue, and chips share one bottom-anchored stack; pointer-events-none lets tile clicks pass through. */}
                <div className="pointer-events-none absolute bottom-5 left-5 right-5 md:bottom-7 md:left-8 md:right-8">
                  <div className="mb-3 flex items-baseline justify-between gap-3 md:mb-4">
                    <span aria-hidden className="block font-serif text-5xl leading-none text-linen md:text-6xl">{t(`common.${g}`)}</span>
                    <span aria-hidden className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-linen/90 transition-transform group-hover:translate-x-0.5">
                      {ctaLabel} <ArrowRight size={14} />
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {cats.map((c) => (
                      <A key={c} to={`/${g}/${c}`} className="pointer-events-auto bg-linen/90 px-3 py-1.5 text-xs font-medium backdrop-blur transition-colors hover:bg-linen">
                        {tl(catalog.categories.find((x) => x.id === c)?.name)}
                      </A>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <nav aria-label={t("nav.categories")} className="no-scrollbar mt-4 flex gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:pb-0">
            {quickCats.map((c) => (
              <A key={c.id} to={`/c/${c.id}`} className="group flex shrink-0 items-center justify-between gap-4 border border-linen-300 bg-linen-50 px-4 py-3 transition-colors hover:border-forest lg:shrink">
                <span>
                  <span className="block text-sm font-medium">{tl(c.name)}</span>
                  <span className="block text-xs text-muted">{t("plp.products", { count: catCount(c.id) })}</span>
                </span>
                <ArrowUpRight size={15} className="shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
              </A>
            ))}
          </nav>
        </PageContainer>
      </section>

      {/* New in */}
      <section className="pb-14 md:pb-20">
        <PageContainer>
          <SectionHeader
            title={t("home.newTitle")}
            action={<A to="/new" className="text-sm font-medium underline underline-offset-4 hover:text-gold-700">{t("home.viewAll")}</A>}
          />
          <Carousel products={newIn} label={t("home.newTitle")} />
        </PageContainer>
      </section>

      {/* Calm editorial campaign strip: Linen in focus with factual code */}
      {linenFibre && linenCode && linenPhoto && (
        <section className="pb-14 md:pb-20">
          <PageContainer>
            <div className="grid overflow-hidden border border-linen-300 bg-linen-200 md:grid-cols-2">
              <div className="flex flex-col justify-center px-6 py-10 md:px-10 md:py-12 xl:px-14">
                <p className="eyebrow mb-3">{t("home.slideFibreEyebrow")}</p>
                <h2 className="text-3xl leading-[1.08] md:text-4xl xl:text-5xl">
                  {t("home.slideFibreTitle", { value: linenCode.value, fibre: tl(linenFibre.name).toLowerCase() })}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-muted md:text-base">
                  {t("home.slideFibreText", { short: tl(linenFibre.short), code: linenCode.code })}
                </p>
                <dl className="mt-6 grid max-w-sm grid-cols-3 gap-4 border-t border-forest/15 pt-4">
                  <div className="flex flex-col-reverse justify-end gap-0.5">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">{t("home.factDiscount")}</dt>
                    <dd className="font-serif text-2xl text-gold-700 md:text-3xl">{linenCode.value}%</dd>
                  </div>
                  <div className="flex flex-col-reverse justify-end gap-0.5">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">{t("home.factEligible")}</dt>
                    <dd className="font-serif text-2xl text-gold-700 md:text-3xl">{linenEligible}</dd>
                  </div>
                  <div className="flex flex-col-reverse justify-end gap-1">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">{t("home.factCode")}</dt>
                    <dd className="pt-1 font-sans text-base font-semibold tracking-[0.1em] text-forest md:text-lg">{linenCode.code}</dd>
                  </div>
                </dl>
                <div className="mt-7 flex flex-wrap gap-3">
                  <A to={`/fibre/${linenFibre.id}`} className="btn btn-primary">
                    {t("home.slideFibreCta", { fibre: tl(linenFibre.name).toLowerCase() })}
                  </A>
                  <A to="/fibre-guide" className="btn btn-outline">
                    {t("home.slideFibreGuide")}
                  </A>
                </div>
              </div>
              <A to={`/fibre/${linenFibre.id}`} className="group relative order-first block aspect-[4/3] overflow-hidden bg-linen-300 md:order-none md:aspect-auto md:min-h-[380px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={linenPhoto.images[1] ?? linenPhoto.images[0]}
                  alt={`${tl(linenPhoto.name)} · ${tl(linenFibre.name)}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-[center_30%] transition duration-700 group-hover:scale-105"
                />
              </A>
            </div>
          </PageContainer>
        </section>
      )}

      {/* Shop by fibre */}
      <section className="pb-14 md:pb-20">
        <PageContainer>
          <SectionHeader eyebrow={t("nav.fibres")} title={t("home.fibreTitle")} text={t("home.fibreText")} action={<A to="/fibre-guide" className="text-sm font-medium underline underline-offset-4 hover:text-gold-700">{t("nav.fibreGuide")}</A>} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-6">
            {shopFibres.map((f) => (
              <A key={f.id} to={`/fibre/${f.id}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-linen-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-forest/65 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-linen">
                    <span className="font-serif text-xl leading-tight md:text-2xl">{tl(f.name)}</span>
                    <ArrowUpRight size={15} className="shrink-0 opacity-75 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted">{t("fibre.products", { count: count(f.id) })} · {t(`fibre.${f.type}`)}</p>
              </A>
            ))}
          </div>
        </PageContainer>
      </section>

      {/* How it works */}
      <section className="bg-forest text-linen">
        <PageContainer className="grid gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="eyebrow mb-3 !text-gold">{t("home.storyEyebrow")}</p>
            <h2 className="text-4xl md:text-5xl">{t("home.storyTitle")}</h2>
            <p className="mt-5 max-w-lg text-linen/75">{t("home.storyText")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <A to="/shipping-returns" className="btn btn-gold">{t("home.storyCta")}</A>
              <A to="/about" className="text-sm font-medium text-linen/85 underline underline-offset-4 hover:text-gold">{t("footer.about")}</A>
            </div>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <li key={n} className="border-t-2 border-gold bg-forest-700 p-5">
                <p className="text-sm font-semibold tracking-widest text-gold">0{n}</p>
                <p className="mt-2 font-medium">{t(`info.how${n}Title`)}</p>
                <p className="mt-1 text-sm text-linen/70">{t(`info.how${n}Text`)}</p>
              </li>
            ))}
          </ol>
        </PageContainer>
      </section>

      {/* Featured brands */}
      <section className="py-14 md:py-20">
        <PageContainer>
          <SectionHeader title={t("home.brandsTitle")} text={t("home.brandsText")} action={<A to="/brands" className="text-sm font-medium underline underline-offset-4 hover:text-gold-700">{t("nav.allBrands")}</A>} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-5">
            {featured.map((b) => {
              const fibres = b.mainFibres
                .map((id) => tl(catalog.fibres.find((f) => f.id === id)?.name))
                .filter(Boolean)
                .join(" · ");
              return (
                <A key={b.id} to={`/b/${b.slug}`} className="group flex flex-col border border-linen-300 border-t-2 border-t-gold bg-linen-50 transition-colors hover:border-forest/40">
                  <div className="aspect-[16/9] overflow-hidden bg-linen-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.heroImage} alt={b.heroPhoto?.alt ?? ""} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col p-4 md:p-5">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.logo} alt="" className="h-9 w-9 shrink-0 border border-linen-200" />
                      <div className="min-w-0">
                        <p className="truncate font-serif text-xl leading-tight md:text-2xl">{b.name}</p>
                        <p className="text-xs text-muted">{b.city}, {b.country}</p>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-muted md:text-sm">{tl(b.tagline)}</p>
                    <p className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-xs text-gold-700">
                      <span className="inline-flex items-center gap-1"><ShieldIcon size={14} /> {t("brand.verified")}</span>
                      {fibres && <span className="text-muted">· {fibres}</span>}
                    </p>
                  </div>
                </A>
              );
            })}
          </div>
        </PageContainer>
      </section>

      {/* Bestsellers */}
      <section className={recent.length > 0 ? "pb-14 md:pb-20" : ""}>
        <PageContainer>
          <SectionHeader
            title={t("home.bestTitle")}
            action={(
              <div className="flex gap-4 text-sm font-medium">
                <A to="/women" className="underline underline-offset-4 hover:text-gold-700">{t("home.heroCtaWomen")}</A>
                <A to="/men" className="underline underline-offset-4 hover:text-gold-700">{t("home.heroCtaMen")}</A>
              </div>
            )}
          />
          <Carousel products={best} label={t("home.bestTitle")} />
        </PageContainer>
      </section>

      {recent.length > 0 && (
        <section>
          <PageContainer>
            <SectionHeader title={t("home.recent")} />
            <Carousel products={recent} label={t("home.recent")} />
          </PageContainer>
        </section>
      )}
    </div>
  );
}
