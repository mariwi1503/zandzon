"use client";

import { useState, useSyncExternalStore, type FocusEvent, type ReactNode, type TouchEvent } from "react";
import { useApp } from "@/components/app/context";
import * as api from "@/lib/api";
import { A } from "@/components/shop/common";
import { ChevronLeft, ChevronRight, PauseIcon, PlayIcon } from "@/components/ui/icons";
import productPhotos from "@/data/product-photos.json";

/** Time each slide stays up while playing. The progress bar's CSS animation drives the advance. */
const SLIDE_MS = 7000;

type Credit = { photographer: string; photo: string };
type Slide = {
  id: string;
  tab: string;
  eyebrow: string;
  title: string;
  text: string;
  actions: ReactNode;
  facts: { value: ReactNode; label: string }[];
  image: { src: string; srcSet?: string; alt: string; position?: string };
  credit?: Credit;
};

const PHOTO_CREDITS = productPhotos as Record<string, { file: string; photo: string; photographer: string }[]>;
const productCredit = (productId: string, index: number): Credit | undefined => PHOTO_CREDITS[productId]?.[index];

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(cb: () => void) {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
/** No autoplay for people who ask the system for less motion (and none before the client knows). */
function useReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED).matches, () => true);
}

function useSlides(): Slide[] {
  const { t, tl, lang } = useApp();
  const catalog = api.getCatalog();
  const settings = api.getSettings();
  const slides: Slide[] = [];

  // 1. Seasonal campaign
  slides.push({
    id: "campaign",
    tab: t("home.heroEyebrow"),
    eyebrow: t("home.heroEyebrow"),
    title: t("home.heroTitle"),
    text: t("home.heroText"),
    actions: (
      <>
        <A to="/women" className="btn btn-primary">{t("home.heroCtaWomen")}</A>
        <A to="/men" className="btn btn-outline">{t("home.heroCtaMen")}</A>
      </>
    ),
    facts: [
      { value: catalog.brands.length, label: t("home.factBrands") },
      { value: catalog.products.length, label: t("home.factGarments") },
      { value: "0%", label: t("home.factSynthetic") },
    ],
    image: {
      src: "/assets/hero/linen-field.jpg",
      srcSet: "/assets/hero/linen-field-sm.jpg 640w, /assets/hero/linen-field.jpg 1000w",
      alt: t("home.heroImageAlt"),
      position: "object-[center_60%]",
    },
    credit: {
      photographer: "Kateryna Hliznitsova",
      photo: "https://unsplash.com/photos/woman-in-white-dress-standing-on-green-grass-field-during-daytime-qwxka3MTUWc",
    },
  });

  // 2. Brand in focus
  const brand = catalog.brands.find((b) => b.id === "b-hennep-co");
  const brandPhoto = catalog.products.find((p) => p.id === "p-011");
  if (brand && brandPhoto) {
    const certNames = brand.certifications
      .map((c) => catalog.certifications.find((x) => x.id === c.certId)?.name)
      .filter(Boolean)
      .join(" · ");
    const mainFibre = catalog.fibres.find((f) => f.id === brand.mainFibres[0]);
    slides.push({
      id: "brand",
      tab: brand.name,
      eyebrow: `${t("home.slideBrandEyebrow")} · ${brand.city}`,
      title: brand.name,
      text: `${tl(brand.tagline)}. ${tl(brand.location)}.`,
      actions: (
        <>
          <A to={`/b/${brand.slug}`} className="btn btn-primary">{t("home.slideBrandCta", { brand: brand.name })}</A>
          {mainFibre && <A to={`/fibre/${mainFibre.id}`} className="btn btn-outline">{t("home.slideFibreCta", { fibre: tl(mainFibre.name).toLowerCase() })}</A>}
        </>
      ),
      facts: [
        { value: catalog.products.filter((p) => p.brandId === brand.id).length, label: t("home.factProducts") },
        { value: <span className="block pt-1 font-sans text-base font-medium leading-snug md:text-lg">{certNames}</span>, label: t("brand.certificates") },
        {
          value: new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-GB", { month: "short", year: "numeric" }).format(new Date(brand.verifiedSince)),
          label: t("home.factVerifiedSince"),
        },
      ],
      image: { src: brandPhoto.images[1] ?? brandPhoto.images[0], alt: `${tl(brandPhoto.name)} · ${brand.name}`, position: "object-[center_30%]" },
      credit: productCredit(brandPhoto.id, 1),
    });
  }

  // 3. Fibre in focus, tied to a discount code that really exists in the settings
  const fibre = catalog.fibres.find((f) => f.id === "linen");
  const code = settings.discountCodes.find((d) => d.fibreId === "linen" && d.type === "percent");
  const fibrePhoto = catalog.products.find((p) => p.id === "p-031");
  if (fibre && code && fibrePhoto) {
    const fibreName = tl(fibre.name).toLowerCase();
    // The code applies to products whose main fibre is linen (lib/pricing.ts).
    const eligible = catalog.products.filter((p) => [...p.fibres].sort((a, b) => b.percentage - a.percentage)[0]?.fibreId === fibre.id).length;
    slides.push({
      id: "fibre",
      tab: t("home.slideFibreTab", { value: code.value, fibre: fibreName }),
      eyebrow: t("home.slideFibreEyebrow"),
      title: t("home.slideFibreTitle", { value: code.value, fibre: fibreName }),
      text: t("home.slideFibreText", { short: tl(fibre.short), code: code.code }),
      actions: (
        <>
          <A to={`/fibre/${fibre.id}`} className="btn btn-primary">{t("home.slideFibreCta", { fibre: fibreName })}</A>
          <A to="/fibre-guide" className="btn btn-outline">{t("home.slideFibreGuide")}</A>
        </>
      ),
      facts: [
        { value: `${code.value}%`, label: t("home.factDiscount") },
        { value: eligible, label: t("home.factEligible") },
        { value: <span className="font-sans text-xl font-medium tracking-[0.12em] md:text-2xl">{code.code}</span>, label: t("home.factCode") },
      ],
      image: { src: fibrePhoto.images[1] ?? fibrePhoto.images[0], alt: `${tl(fibrePhoto.name)} · ${tl(fibre.name)}`, position: "object-[center_35%]" },
      credit: productCredit(fibrePhoto.id, 1),
    });
  }
  return slides;
}

export function HeroSlider() {
  const { t } = useApp();
  const slides = useSlides();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);

  const total = slides.length;
  const playing = total > 1 && !reduced && !userPaused && !hovered && !focused;
  const go = (i: number) => setIndex(((i % total) + total) % total);

  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    setTouchX(null);
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("home.sliderLabel")}
      className="relative bg-linen-200"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        else if (e.key === "ArrowLeft") go(index - 1);
      }}
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Slides are stacked in one grid cell, so the section keeps the height of the tallest one and slides crossfade. */}
        <div className="grid grid-cols-1" aria-live={playing ? "off" : "polite"}>
          {slides.map((s, i) => {
            const active = i === index;
            const Heading = i === 0 ? "h1" : "h2";
            return (
              <div
                key={s.id}
                role="group"
                aria-roledescription="slide"
                aria-label={t("home.sliderSlideOf", { n: i + 1, total })}
                inert={!active}
                className={`grid min-w-0 grid-cols-1 content-start transition-opacity duration-700 ease-out [grid-area:1/1] md:grid-cols-2 md:content-stretch ${active ? "z-10 opacity-100" : "pointer-events-none opacity-0"}`}
              >
                <div className="flex min-w-0 flex-col justify-start px-5 md:justify-center pb-4 pt-8 md:px-8 md:pb-36 md:pt-16 xl:px-12">
                  <p className="eyebrow mb-4">{s.eyebrow}</p>
                  <Heading className="text-[2.6rem] leading-[1.02] md:text-6xl xl:text-[5.2rem]">{s.title}</Heading>
                  <p className="mt-5 max-w-md text-base text-muted md:text-lg">{s.text}</p>
                  <div className="mt-8 flex flex-wrap gap-3">{s.actions}</div>
                  <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-forest/15 pt-5 md:mt-10 md:pt-6">
                    {s.facts.map((f) => (
                      <div key={f.label} className="flex flex-col-reverse justify-end gap-1">
                        <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{f.label}</dt>
                        <dd className="font-serif text-3xl leading-tight text-gold-700 md:text-4xl">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="relative order-first aspect-[4/3] bg-linen-300 md:order-none md:aspect-auto md:min-h-[680px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.image.src}
                    srcSet={s.image.srcSet}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    alt={s.image.alt}
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    className={`absolute inset-0 h-full w-full object-cover ${s.image.position ?? ""}`}
                  />
                  {s.credit && (
                    <a
                      href={`${s.credit.photo}?utm_source=zand_en_zon&utm_medium=referral`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-3 right-4 text-[10px] text-linen/90 [text-shadow:0_1px_2px_rgb(0_0_0/0.6)] hover:underline"
                    >
                      {t("pdp.photoBy")}: {s.credit.photographer} {t("pdp.photoOn")} Unsplash
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {total > 1 && (
          <div className="relative z-20 px-5 pb-8 pt-2 md:absolute md:bottom-10 md:left-8 md:w-[calc(50%-4rem)] md:p-0 xl:left-12 xl:w-[calc(50%-6rem)]">
            <div className="flex items-end gap-4">
              <ol className="grid flex-1 gap-3" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
                {slides.map((s, i) => {
                  const active = i === index;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-label={t("home.sliderGoTo", { label: s.tab })}
                        aria-current={active ? "true" : undefined}
                        className="group block w-full py-2 text-left"
                      >
                        <span className="block h-0.5 overflow-hidden bg-forest/15">
                          {active && (
                            <span
                              key={`${index}-${reduced}`}
                              onAnimationEnd={() => go(index + 1)}
                              className={`block h-full origin-left bg-forest ${reduced ? "" : "animate-[slide-progress_linear_forwards]"}`}
                              style={reduced ? undefined : { animationDuration: `${SLIDE_MS}ms`, animationPlayState: playing ? "running" : "paused" }}
                            />
                          )}
                        </span>
                        <span className={`mt-2 flex gap-2 text-[11px] uppercase tracking-[0.14em] ${active ? "text-forest" : "text-muted group-hover:text-forest"}`}>
                          <span className="font-semibold">{String(i + 1).padStart(2, "0")}</span>
                          <span className="hidden truncate sm:inline">{s.tab}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="flex shrink-0 gap-1">
                {!reduced && (
                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-label={userPaused ? t("home.sliderPlay") : t("home.sliderPause")}
                    className="grid h-10 w-10 place-items-center border border-forest/20 hover:border-forest"
                  >
                    {userPaused ? <PlayIcon size={16} /> : <PauseIcon size={16} />}
                  </button>
                )}
                <button type="button" onClick={() => go(index - 1)} aria-label={t("home.sliderPrev")} className="grid h-10 w-10 place-items-center border border-forest/20 hover:border-forest">
                  <ChevronLeft size={18} />
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label={t("home.sliderNext")} className="grid h-10 w-10 place-items-center border border-forest/20 hover:border-forest">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
