"use client";

import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { A, Carousel, PageContainer, SectionHeader } from "@/components/shop/common";
import { ArrowUpRight, ShieldIcon } from "@/components/ui/icons";
import { isSoldOut } from "@/lib/filters";

const HERO_CREDIT = {
  photographer: "Alexi Romano",
  photo: "https://unsplash.com/photos/woman-near-pigeons-CCx6Fz_CmOI",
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
                <span className="hidden text-xs text-muted xl:block">{it.text}</span>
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
  const shopFibres = ["linen", "organic-cotton", "wool", "hemp", "silk", "cashmere"].map((id) => catalog.fibres.find((f) => f.id === id)!).filter(Boolean);
  const featured = catalog.brands.filter((b) => b.featured).slice(0, 6);
  const newIn = [...catalog.products].filter((p) => p.isNew && !isSoldOut(p)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  const best = [...catalog.products].filter((p) => !isSoldOut(p)).sort((a, b) => b.popularity - a.popularity).slice(0, 10);
  const recent = api.getPrefs().recentlyViewed.map((id) => catalog.products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
  const womenImg = catalog.products.find((p) => p.id === "p-003")?.images[0];
  const menImg = catalog.products.find((p) => p.id === "p-031")?.images[0];
  const count = (id: string) => catalog.products.filter((p) => p.fibres.some((f) => f.fibreId === id)).length;

  return (
    <div>
      {/* Hero: full-bleed photo under a forest wash, light serif title with an italic gold second line. */}
      <section className="relative isolate overflow-hidden bg-forest text-linen">
        <picture>
          <source media="(min-width: 768px)" srcSet="/assets/hero/makers-md.jpg 1280w, /assets/hero/makers-wide.jpg 2200w" sizes="100vw" />
          <img
            src="/assets/hero/makers-sm.jpg"
            alt={t("home.heroImageAlt")}
            fetchPriority="high"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[59%_center] md:object-[center_42%]"
          />
        </picture>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(31_42_36/0.92)_0%,rgb(31_42_36/0.7)_55%,rgb(31_42_36/0.25)_100%)] md:bg-[linear-gradient(90deg,rgb(31_42_36/0.91)_0%,rgb(31_42_36/0.6)_43%,rgb(31_42_36/0.02)_82%)]"
        />
        <div className="mx-auto flex min-h-[570px] max-w-[1440px] items-center px-5 py-14 md:min-h-[590px] md:px-8 md:py-20 lg:min-h-[670px] xl:px-12">
          <div className="max-w-[600px]">
            <p className="eyebrow !text-gold">{t("home.heroKicker")}</p>
            <h1 className="mb-6 mt-6 text-[3.6rem] leading-[0.95] tracking-[-0.02em] text-linen md:text-[5.5rem] xl:text-[6.6rem]">
              {t("home.heroTitleA")}
              <br />
              <em className="font-medium text-[#e7cba0]">{t("home.heroTitleB")}</em>
            </h1>
            <p className="mb-8 max-w-[420px] text-sm leading-[1.9] text-linen/85 md:text-base">{t("home.heroText")}</p>
            <div className="flex flex-wrap gap-3">
              <A to="/women" className="btn border-linen bg-linen text-xs font-semibold uppercase tracking-[0.15em] text-forest hover:bg-linen-50">
                {t("home.heroCtaWomen")} <ArrowUpRight size={14} />
              </A>
              <A to="/men" className="btn border-linen/60 text-xs font-semibold uppercase tracking-[0.15em] text-linen hover:border-linen hover:bg-linen/10">
                {t("home.heroCtaMen")}
              </A>
            </div>
          </div>
        </div>
        <p className="absolute bottom-8 right-5 hidden items-center gap-3 text-[11px] uppercase tracking-[0.12em] text-linen md:flex md:right-8 xl:right-12">
          <span aria-hidden className="h-px w-10 bg-linen/60" />
          {t("home.heroNote")}
        </p>
        <a
          href={`${HERO_CREDIT.photo}?utm_source=zand_en_zon&utm_medium=referral`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 right-3 text-[10px] text-linen/60 hover:underline md:bottom-2"
        >
          {t("pdp.photoBy")}: {HERO_CREDIT.photographer} {t("pdp.photoOn")} Unsplash
        </a>
      </section>

      <ValueBar />

      {/* Shop by fibre */}
      <section className="py-16 md:py-24">
        <PageContainer>
          <SectionHeader eyebrow={t("nav.fibres")} title={t("home.fibreTitle")} text={t("home.fibreText")} action={<A to="/fibre-guide" className="text-sm font-medium underline underline-offset-4">{t("nav.fibreGuide")}</A>} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-6">
            {shopFibres.map((f) => (
              <A key={f.id} to={`/fibre/${f.id}`} className="group block">
                <div className="relative aspect-square overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-forest/55 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 font-serif text-2xl text-linen md:text-[1.7rem]">{tl(f.name)}</span>
                </div>
                <p className="mt-2 text-xs text-muted">{t("fibre.products", { count: count(f.id) })} · {t(`fibre.${f.type}`)}</p>
              </A>
            ))}
          </div>
        </PageContainer>
      </section>

      {/* Categories */}
      <section className="pb-16 md:pb-24">
        <PageContainer>
          <SectionHeader title={t("home.categoryTitle")} />
          <div className="grid gap-3 md:grid-cols-2 md:gap-5">
            {([
              ["women", womenImg, ["dresses", "shirts", "knitwear", "trousers"]],
              ["men", menImg, ["shirts", "knitwear", "trousers", "outerwear"]],
            ] as const).map(([g, img, cats]) => (
              <div key={g} className="group relative overflow-hidden bg-linen-200">
                <A to={`/${g}`} className="block" aria-label={t(`common.${g}`)}>
                  <div className="aspect-[4/3] md:aspect-[5/4]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" loading="lazy" className="h-full w-full object-cover object-[center_25%] transition duration-700 group-hover:scale-105" />
                  </div>
                  <span className="absolute inset-0 bg-gradient-to-t from-forest/70 via-forest/5 to-transparent" />
                </A>
                {/* Title and chips share one bottom-anchored stack, so wrapping chips push the title up instead of covering it.
                    The stack ignores the pointer, so clicks on the title still reach the tile link underneath. */}
                <div className="pointer-events-none absolute bottom-5 left-5 right-5 md:left-8">
                  <span aria-hidden className="mb-3 block font-serif text-5xl leading-none text-linen md:mb-4 md:text-6xl">{t(`common.${g}`)}</span>
                  <div className="flex flex-wrap gap-2">
                    {cats.map((c) => (
                      <A key={c} to={`/${g}/${c}`} className="pointer-events-auto bg-linen/90 px-3 py-1.5 text-xs font-medium backdrop-blur hover:bg-linen">
                        {tl(catalog.categories.find((x) => x.id === c)?.name)}
                      </A>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </PageContainer>
      </section>

      {/* New in */}
      <section className="pb-16 md:pb-24">
        <PageContainer>
          <SectionHeader title={t("home.newTitle")} action={<A to="/new" className="mr-0 text-sm font-medium underline underline-offset-4 md:mr-28">{t("home.viewAll")}</A>} />
          <Carousel products={newIn} label={t("home.newTitle")} />
        </PageContainer>
      </section>

      {/* How it works */}
      <section className="bg-forest text-linen">
        <PageContainer className="grid gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="eyebrow mb-3 !text-gold">{t("home.storyEyebrow")}</p>
            <h2 className="text-4xl md:text-5xl">{t("home.storyTitle")}</h2>
            <p className="mt-5 max-w-lg text-linen/75">{t("home.storyText")}</p>
            <A to="/shipping-returns" className="btn btn-gold mt-8">{t("home.storyCta")}</A>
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
      <section className="py-16 md:py-24">
        <PageContainer>
          <SectionHeader title={t("home.brandsTitle")} text={t("home.brandsText")} action={<A to="/brands" className="text-sm font-medium underline underline-offset-4">{t("nav.allBrands")}</A>} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
            {featured.map((b) => (
              <A key={b.id} to={`/b/${b.slug}`} className="group block bg-linen-50">
                <div className="relative aspect-[16/9] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.heroImage} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.logo} alt="" className="absolute bottom-3 left-3 h-12 w-12 shadow md:h-14 md:w-14" />
                </div>
                <div className="p-4">
                  <p className="font-serif text-xl md:text-2xl">{b.name}</p>
                  <p className="mt-1 text-xs text-muted md:text-sm">{tl(b.tagline)}</p>
                  <p className="mt-2 flex items-center gap-1 text-xs text-gold-700">
                    <ShieldIcon size={14} /> {t("brand.verified")}
                  </p>
                </div>
              </A>
            ))}
          </div>
        </PageContainer>
      </section>

      {/* Bestsellers */}
      <section className="pb-8">
        <PageContainer>
          <SectionHeader title={t("home.bestTitle")} />
          <Carousel products={best} label={t("home.bestTitle")} />
        </PageContainer>
      </section>

      {recent.length > 0 && (
        <section className="pt-16">
          <PageContainer>
            <SectionHeader title={t("home.recent")} />
            <Carousel products={recent} label={t("home.recent")} />
          </PageContainer>
        </section>
      )}
    </div>
  );
}
