"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { fibreClaims, isSoldOut } from "@/lib/filters";
import type { Product } from "@/lib/types";
import { A, Breadcrumbs, Carousel, PageContainer, Price, ProductCard, SectionHeader, WishlistButton, useSimulatedLoading } from "@/components/shop/common";
import { CertificateList } from "@/components/shop/Certificates";
import { Modal } from "@/components/ui/Overlay";
import { CheckIcon, ChevronLeft, ChevronRight, ClockIcon, ReturnIcon, ShieldIcon, TruckIcon, ZoomIcon } from "@/components/ui/icons";
import { NotFoundPage } from "./NotFoundPage";
import productPhotos from "@/data/product-photos.json";

type PhotoCredit = { file: string; source: string; photo: string; photographer: string; profile: string | null };
const PHOTO_CREDITS = productPhotos as Record<string, PhotoCredit[]>;

const FIBRE_COLOURS = ["#C9A46A", "#8F9C84", "#B0603E", "#5B625D"];

function Gallery({ product, alt }: { product: Product; alt: string }) {
  const { t } = useApp();
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const total = product.images.length;
  const credit = PHOTO_CREDITS[product.id]?.[index];
  const go = (i: number) => {
    const n = (i + total) % total;
    setIndex(n);
    scroller.current?.scrollTo({ left: n * scroller.current.clientWidth, behavior: "smooth" });
  };
  return (
    <div className="md:grid md:grid-cols-[80px_1fr] md:content-start md:gap-x-4 md:gap-y-2">
      <div className="order-2 hidden flex-col gap-3 md:flex">
        {product.images.map((src, i) => (
          <button key={src} onClick={() => go(i)} aria-label={t("pdp.image", { n: i + 1, total })} aria-current={i === index} className={`border-2 ${i === index ? "border-forest" : "border-transparent opacity-70 hover:opacity-100"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="aspect-[4/5] w-full object-cover" />
          </button>
        ))}
      </div>
      <div className="relative md:order-2 -mx-4 md:mx-0">
        <div
          ref={scroller}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== index) setIndex(i);
          }}
        >
          {product.images.map((src, i) => (
            <button key={src} className="relative w-full shrink-0 snap-center cursor-zoom-in" onClick={() => { setIndex(i); setZoom(true); }} aria-label={t("pdp.zoom")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${alt} · ${t("pdp.image", { n: i + 1, total })}`} className="aspect-[4/5] w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 md:hidden">
          {product.images.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-forest" : "w-1.5 bg-forest/30"}`} />
          ))}
        </div>
        <span className="pointer-events-none absolute right-4 top-4 hidden items-center gap-1 bg-linen-50/90 px-2 py-1 text-xs md:flex">
          <ZoomIcon size={14} /> {t("pdp.zoom")}
        </span>
        <button onClick={() => go(index - 1)} className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center bg-linen-50/90 hover:bg-linen-50 md:grid" aria-label={t("home.prev")}>
          <ChevronLeft />
        </button>
        <button onClick={() => go(index + 1)} className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center bg-linen-50/90 hover:bg-linen-50 md:grid" aria-label={t("home.next")}>
          <ChevronRight />
        </button>
      </div>
      {credit && (
        <p className="mt-2 text-[11px] text-muted md:order-3 md:col-start-2 md:mt-0">
          {t("pdp.photoBy")}:{" "}
          {credit.profile ? (
            <a href={`${credit.profile}?utm_source=zand_en_zon&utm_medium=referral`} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{credit.photographer}</a>
          ) : (
            credit.photographer
          )}{" "}
          {t("pdp.photoOn")}{" "}
          <a href={`${credit.photo}?utm_source=zand_en_zon&utm_medium=referral`} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{credit.source}</a>
        </p>
      )}
      <Modal open={zoom} onClose={() => setZoom(false)} title={alt} size="lg">
        <div className="relative">
          <ZoomableImage src={product.images[index]} alt={`${alt} · ${t("pdp.image", { n: index + 1, total })}`} />
          <div className="mt-3 flex justify-center gap-2">
            {product.images.map((src, i) => (
              <button key={src} onClick={() => setIndex(i)} className={`h-16 w-14 border-2 ${i === index ? "border-forest" : "border-transparent"}`} aria-label={t("pdp.image", { n: i + 1, total })}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ZoomableImage({ src, alt }: { src: string; alt: string }) {
  const [origin, setOrigin] = useState<string | null>(null);
  return (
    <div
      className="relative overflow-hidden bg-linen-200"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
      onMouseLeave={() => setOrigin(null)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="mx-auto max-h-[70vh] w-auto object-contain transition-transform duration-200" style={origin ? { transform: "scale(2.2)", transformOrigin: origin } : undefined} />
    </div>
  );
}

function SizeGuide({ product }: { product: Product }) {
  const { t } = useApp();
  if (product.sizeChart === "one-size") return <p className="text-sm">{t("pdp.oneSizeText")}</p>;
  const rows =
    product.sizeChart === "women"
      ? [["XS", "34", "80–83", "62–65", "88–91"], ["S", "36", "84–87", "66–69", "92–95"], ["M", "38", "88–92", "70–74", "96–100"], ["L", "40", "93–97", "75–79", "101–105"], ["XL", "42", "98–103", "80–85", "106–111"]]
      : [["S", "46", "88–94", "76–82", "90–96"], ["M", "48", "95–101", "83–89", "97–103"], ["L", "50", "102–108", "90–96", "104–110"], ["XL", "52", "109–115", "97–103", "111–117"], ["XXL", "54", "116–122", "104–110", "118–124"]];
  return (
    <div>
      <p className="mb-4 text-sm text-muted">{t("pdp.sizeGuideText")}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-forest/20">
              {[t("pdp.size"), t("pdp.nlSize"), t("pdp.chest"), t("pdp.waist"), t("pdp.hips")].map((h) => (
                <th key={h} className="py-2 pr-4 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-linen-300">
                {r.map((c, i) => (
                  <td key={i} className={`py-2 pr-4 ${i === 0 ? "font-medium" : ""}`}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function FibreComposition({ product }: { product: Product }) {
  const { t, tl } = useApp();
  const catalog = api.getCatalog();
  const names = new Map(catalog.fibres.map((f) => [f.id, f.name]));
  const claims = fibreClaims(product, names);
  const reviewed = product.fibres.map((f) => catalog.fibres.find((x) => x.id === f.fibreId)).filter((f) => f?.rule === "manual_review");
  return (
    <section className="card p-5 md:p-6" aria-labelledby="composition">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="composition" className="text-2xl">{t("pdp.composition")}</h2>
        <ShieldIcon size={20} className="text-gold-700" />
      </div>
      <div className="mt-4 flex h-3 overflow-hidden" aria-hidden="true">
        {product.fibres.map((f, i) => (
          <span key={f.fibreId} style={{ width: `${f.percentage}%`, background: FIBRE_COLOURS[i % FIBRE_COLOURS.length] }} />
        ))}
      </div>
      <ul className="mt-4 space-y-3">
        {product.fibres.map((f, i) => {
          const fib = catalog.fibres.find((x) => x.id === f.fibreId);
          return (
            <li key={f.fibreId} className="flex items-start gap-3">
              <span className="mt-1.5 h-3 w-3 shrink-0" style={{ background: FIBRE_COLOURS[i % FIBRE_COLOURS.length] }} />
              <div className="flex-1">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <A to={`/fibre/${f.fibreId}`} className="font-serif text-xl hover:underline">
                    {f.percentage}% {tl(fib?.name).toLowerCase()}
                  </A>
                  <span className="text-xs text-muted">{fib ? t(`pdp.${fib.type}Type`) : ""}</span>
                </p>
                <p className="text-xs text-muted">{t("pdp.origin", { origin: t(`countries.${f.origin}`) })}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {reviewed.length > 0 && (
        <p className="mt-4 flex gap-2 bg-gold/15 p-3 text-xs text-gold-700">
          <ClockIcon size={16} className="shrink-0" />
          {t("pdp.reviewNotice", { fibre: reviewed.map((f) => tl(f!.name).toLowerCase()).join(", ") })}
        </p>
      )}
      <div className="mt-5 border-t border-linen-300 pt-4">
        <p className="text-sm font-medium">{t("pdp.claims")}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {claims.map((c) => (
            <li key={c.en} className="inline-flex items-center gap-1.5 bg-sage-100 px-2.5 py-1 text-xs font-medium">
              <CheckIcon size={13} /> {tl(c)}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">{t("pdp.claimsHint")} {t("pdp.compositionText")}</p>
      </div>
    </section>
  );
}

export function ProductPage({ slug }: { slug: string }) {
  useStoreVersion();
  const { t, tl, ui } = useApp();
  const product = api.getProduct(slug);
  const catalog = api.getCatalog();
  const [colour, setColour] = useState<string>(product?.colours[0] ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [guide, setGuide] = useState(false);
  const loading = useSimulatedLoading(slug);
  const settings = api.getSettings();
  const country = api.getPrefs().country;

  useEffect(() => {
    if (product) api.addRecentlyViewed(product.id);
  }, [product]);

  const related = useMemo(() => {
    if (!product) return { brand: [], similar: [], recent: [] as Product[] };
    const brand = catalog.products.filter((p) => p.brandId === product.brandId && p.id !== product.id && !isSoldOut(p)).slice(0, 4);
    const main = product.fibres[0].fibreId;
    const similar = catalog.products
      .filter((p) => p.id !== product.id && p.brandId !== product.brandId && (p.categoryId === product.categoryId || p.fibres[0].fibreId === main))
      .sort((a, b) => Number(b.categoryId === product.categoryId && b.fibres[0].fibreId === main) - Number(a.categoryId === product.categoryId && a.fibres[0].fibreId === main) || b.popularity - a.popularity)
      .slice(0, 4);
    const recent = api.getPrefs().recentlyViewed.filter((id) => id !== product.id).map((id) => catalog.products.find((p) => p.id === id)).filter((p): p is Product => !!p).slice(0, 8);
    return { brand, similar, recent };
  }, [product, catalog]);

  if (!product) return <NotFoundPage message={t("pdp.notFound")} />;
  const brand = catalog.brands.find((b) => b.id === product.brandId)!;
  const cat = catalog.categories.find((c) => c.id === product.categoryId);
  const variants = product.variants.filter((v) => v.colour === colour);
  const variant = size ? variants.find((v) => v.size === size) : undefined;
  const soldOut = isSoldOut(product);
  const colourSoldOut = variants.every((v) => v.stock <= 0);
  const certs = brand.certifications.filter((c) => product.certifications.includes(c.certId));
  const shippingPrice = settings.shipping[country];
  const name = tl(product.name);

  const add = () => {
    if (!variant) {
      setSizeError(true);
      return;
    }
    const res = api.addToCart(product.id, variant.sku, 1);
    if (res.ok) {
      ui.openMiniCart();
      ui.toast(t("pdp.addedToBag"), "success");
    } else ui.toast(t("cart.maxStock", { count: variant.stock }), "error");
  };

  const addButton = (
    <button className="btn btn-primary flex-1" onClick={add} disabled={soldOut || colourSoldOut || (!!variant && variant.stock <= 0)} aria-describedby={sizeError ? "size-error" : undefined}>
      {soldOut || colourSoldOut ? t("pdp.soldOut") : !size ? t("pdp.selectSize") : t("pdp.addToBag")}
    </button>
  );

  return (
    <div className="pb-24 md:pb-0">
      <PageContainer className="pt-4 md:pt-6">
        <Breadcrumbs
          items={[
            { label: t("common.home"), to: "/" },
            { label: t(`common.${product.gender}`), to: `/${product.gender}` },
            ...(cat ? [{ label: tl(cat.name), to: `/${product.gender}/${cat.id}` }] : []),
            { label: name },
          ]}
        />
        {loading ? (
          <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] lg:gap-14" aria-busy="true">
            <div className="skeleton aspect-[4/5]" />
            <div className="space-y-4">
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-10 w-3/4" />
              <div className="skeleton h-6 w-24" />
              <div className="skeleton h-40 w-full" />
            </div>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] lg:gap-14">
            <Gallery product={product} alt={`${name} · ${brand.name}`} />
            <div>
              <A to={`/b/${brand.slug}`} className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 hover:underline">{brand.name}</A>
              <h1 className="mt-1 text-4xl leading-tight md:text-[2.75rem]">{name}</h1>
              <Price price={product.price} compareAt={product.compareAtPrice} className="mt-3 text-xl" />
              <p className="mt-1 text-xs text-muted">{t("cart.vat", { rate: settings.vatRate, amount: formatMoney(Math.round((product.price * settings.vatRate) / (100 + settings.vatRate))) })}</p>

              <div className="mt-6">
                <p className="mb-2 text-sm">
                  <span className="font-medium">{t("pdp.colour")}:</span> {tl(catalog.colours.find((c) => c.id === colour)?.name)}
                </p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("pdp.colour")}>
                  {product.colours.map((c) => {
                    const col = catalog.colours.find((x) => x.id === c)!;
                    return (
                      <button
                        key={c}
                        role="radio"
                        aria-checked={c === colour}
                        aria-label={tl(col.name)}
                        onClick={() => {
                          setColour(c);
                          setSize(null);
                        }}
                        className={`h-10 w-10 rounded-full border-2 p-0.5 ${c === colour ? "border-forest" : "border-transparent hover:border-linen-300"}`}
                      >
                        <span className="block h-full w-full rounded-full border border-forest/15" style={{ background: col.hex }} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium">{t("pdp.size")}</span>
                  <button onClick={() => setGuide(true)} className="underline underline-offset-4 hover:text-gold-700">{t("pdp.sizeGuide")}</button>
                </div>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("pdp.size")}>
                  {variants.map((v) => {
                    const out = v.stock <= 0;
                    return (
                      <button
                        key={v.sku}
                        role="radio"
                        aria-checked={size === v.size}
                        aria-label={out ? t("pdp.outOfStock", { size: v.size }) : v.size}
                        disabled={out}
                        onClick={() => {
                          setSize(v.size);
                          setSizeError(false);
                        }}
                        className={`h-11 min-w-14 border px-3 text-sm ${size === v.size ? "border-forest bg-forest text-linen" : "border-linen-300 bg-linen-50 hover:border-forest"} disabled:cursor-not-allowed disabled:text-muted/60 disabled:line-through`}
                      >
                        {v.size}
                      </button>
                    );
                  })}
                </div>
                <p id="size-error" className="mt-2 min-h-5 text-xs" aria-live="polite">
                  {sizeError ? (
                    <span className="text-terracotta">{t("pdp.selectSize")}</span>
                  ) : variant ? (
                    variant.stock <= 3 ? (
                      <span className="text-terracotta">{t("pdp.onlyLeft", { count: variant.stock })}</span>
                    ) : (
                      <span className="text-sage">● {t("pdp.inStock")}</span>
                    )
                  ) : null}
                </p>
              </div>

              <div className="mt-3 hidden gap-2 md:flex">
                {addButton}
                <WishlistButton product={product} className="!h-12 !w-12 !rounded-none border border-forest/20" />
              </div>

              <ul className="mt-6 space-y-2.5 border-y border-linen-300 py-5 text-sm">
                <li className="flex gap-3">
                  <TruckIcon size={20} className="shrink-0 text-gold-700" />
                  <span>
                    {t("pdp.shipsFrom", { brand: brand.name, min: brand.shippingDays[0], max: brand.shippingDays[1], price: formatMoney(shippingPrice) })}
                    <span className="block text-xs text-muted">{t("pdp.freeFrom", { brand: brand.name, amount: formatMoney(settings.shipping.freeThreshold) })}</span>
                  </span>
                </li>
                <li className="flex gap-3">
                  <ReturnIcon size={20} className="shrink-0 text-gold-700" /> {t("pdp.returns")}
                </li>
              </ul>

              <div className="mt-6">
                <FibreComposition product={product} />
              </div>

              <div className="mt-6 divide-y divide-linen-300 border-y border-linen-300">
                <details open className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-medium">{t("pdp.description")}<span className="transition group-open:rotate-45">+</span></summary>
                  <p className="mt-3 text-sm leading-relaxed">{tl(product.description)}</p>
                  <p className="mt-3 text-sm"><span className="font-medium">{t("pdp.madeIn")}:</span> {t(`countries.${product.madeIn}`)}</p>
                </details>
                <details className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-medium">{t("pdp.care")}<span className="transition group-open:rotate-45">+</span></summary>
                  <p className="mt-3 text-sm leading-relaxed">{tl(product.care)}</p>
                </details>
                <details open className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-medium">{t("pdp.certificates")} ({certs.length})<span className="transition group-open:rotate-45">+</span></summary>
                  <div className="mt-3">
                    <CertificateList certs={certs} />
                  </div>
                </details>
              </div>
            </div>
          </div>
        )}
      </PageContainer>

      {/* Mobile sticky add to bag */}
      {!loading && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-linen-300 bg-linen/95 p-3 backdrop-blur md:hidden">
          {addButton}
          <WishlistButton product={product} className="!h-12 !w-12 !rounded-none border border-forest/20" />
        </div>
      )}

      <PageContainer className="mt-16">
        <div className="grid items-center gap-6 bg-linen-200 p-5 md:grid-cols-[auto_1fr_auto] md:p-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.logo} alt={`${brand.name} logo`} className="h-20 w-20" />
          <div>
            <h2 className="text-3xl">{t("pdp.aboutBrand", { brand: brand.name })}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{tl(brand.story)}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-gold-700"><ShieldIcon size={14} /> {t("brand.verified")}</p>
          </div>
          <A to={`/b/${brand.slug}`} className="btn btn-outline">{t("pdp.visitBrand")}</A>
        </div>
      </PageContainer>

      {related.brand.length > 0 && (
        <PageContainer className="mt-16">
          <SectionHeader title={t("pdp.moreFromBrand", { brand: brand.name })} />
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
            {related.brand.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </PageContainer>
      )}
      {related.similar.length > 0 && (
        <PageContainer className="mt-16">
          <SectionHeader title={t("pdp.similar")} />
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
            {related.similar.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </PageContainer>
      )}
      {related.recent.length > 0 && (
        <PageContainer className="mt-16">
          <SectionHeader title={t("pdp.recentlyViewed")} />
          <Carousel products={related.recent} label={t("pdp.recentlyViewed")} />
        </PageContainer>
      )}

      <Modal open={guide} onClose={() => setGuide(false)} title={t("pdp.sizeGuideTitle")}>
        <SizeGuide product={product} />
      </Modal>
    </div>
  );
}
