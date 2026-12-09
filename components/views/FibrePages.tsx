"use client";

import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { A, Breadcrumbs, PageContainer } from "@/components/shop/common";
import { ProductListing } from "@/components/shop/ProductListing";
import { CheckIcon, CloseIcon, ClockIcon } from "@/components/ui/icons";
import { NotFoundPage } from "./NotFoundPage";
import type { Fibre } from "@/lib/types";

function RuleBadge({ rule }: { rule: Fibre["rule"] }) {
  const { t } = useApp();
  const style = rule === "allowed" ? "bg-sage-100 text-forest" : rule === "manual_review" ? "bg-gold/25 text-gold-700" : "bg-terracotta-100 text-terracotta";
  const Icon = rule === "allowed" ? CheckIcon : rule === "manual_review" ? ClockIcon : CloseIcon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium ${style}`}>
      <Icon size={14} /> {t(`fibre.${rule}`)}
    </span>
  );
}

const utm = (url: string) => `${url}?utm_source=zand_en_zon&utm_medium=referral`;

function PhotoCredit({ credit }: { credit: NonNullable<Fibre["photo"]> }) {
  const { t } = useApp();
  return (
    <p className="absolute bottom-2 right-2 bg-linen-50/85 px-2 py-0.5 text-[11px] text-muted">
      {t("pdp.photoBy")}:{" "}
      {credit.profile ? (
        <a href={utm(credit.profile)} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{credit.photographer}</a>
      ) : (
        credit.photographer
      )}{" "}
      {t("pdp.photoOn")}{" "}
      <a href={utm(credit.photo)} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{credit.source}</a>
    </p>
  );
}

export function FibrePage({ fibreId }: { fibreId: string }) {
  useStoreVersion();
  const { t, tl } = useApp();
  const catalog = api.getCatalog();
  const fibre = catalog.fibres.find((f) => f.id === fibreId);
  if (!fibre) return <NotFoundPage message={t("fibre.notFound")} />;
  return (
    <div>
      <section className="bg-linen-200">
        <div className="mx-auto grid max-w-[1440px] md:grid-cols-[1.2fr_1fr]">
          <div className="px-4 py-10 md:px-8 md:py-16 xl:px-12">
            <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("nav.fibreGuide"), to: "/fibre-guide" }, { label: tl(fibre.name) }]} />
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">{t(`fibre.${fibre.type}`)}</span>
              <RuleBadge rule={fibre.rule} />
            </div>
            <h1 className="mt-3 text-5xl md:text-7xl">{tl(fibre.name)}</h1>
            <p className="mt-4 max-w-xl font-serif text-2xl italic text-forest-600">{tl(fibre.short)}</p>
            <p className="mt-4 max-w-xl leading-relaxed text-muted">{tl(fibre.description)}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {fibre.properties.map((p) => (
                <li key={p.en} className="flex items-center gap-1.5 border border-forest/15 bg-linen-50 px-3 py-1.5 text-sm">
                  <CheckIcon size={14} className="text-gold-700" /> {tl(p)}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative min-h-56">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fibre.image} alt={fibre.photo?.alt ?? ""} className="absolute inset-0 h-full w-full object-cover" />
            {fibre.photo && <PhotoCredit credit={fibre.photo} />}
          </div>
        </div>
      </section>
      <PageContainer className="pt-10">
        <h2 className="mb-6 text-3xl">{t("fibre.shopAll", { fibre: tl(fibre.name).toLowerCase() })}</h2>
        <ProductListing query={{ fibre: fibre.id }} />
      </PageContainer>
    </div>
  );
}

export function FibreGuidePage() {
  useStoreVersion();
  const { t, tl } = useApp();
  const catalog = api.getCatalog();
  const allowed = catalog.fibres.filter((f) => f.rule === "allowed");
  const review = catalog.fibres.filter((f) => f.rule === "manual_review");
  const count = (id: string) => catalog.products.filter((p) => p.fibres.some((f) => f.fibreId === id)).length;
  const blocked = [
    { en: "Polyester", nl: "Polyester" },
    { en: "Nylon (polyamide)", nl: "Nylon (polyamide)" },
    { en: "Acrylic", nl: "Acryl" },
    { en: "Elastane", nl: "Elastaan" },
  ];
  return (
    <PageContainer className="pt-6 md:pt-8">
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("nav.fibreGuide") }]} />
      <h1 className="text-5xl md:text-6xl">{t("fibre.guideTitle")}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{t("fibre.guideIntro")}</p>

      <section className="mt-12">
        <div className="mb-5 flex items-center gap-3">
          <h2 className="text-3xl">{t("fibre.allowedTitle")}</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allowed.map((f) => (
            <A key={f.id} to={`/fibre/${f.id}`} className="group flex gap-4 border-t-2 border-gold bg-linen-50 p-4 hover:bg-linen-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.image} alt="" className="h-24 w-24 shrink-0 object-cover" />
              <div>
                <p className="eyebrow">{t(`fibre.${f.type}`)}</p>
                <p className="font-serif text-2xl group-hover:underline">{tl(f.name)}</p>
                <p className="text-sm text-muted">{tl(f.short)}</p>
                <p className="mt-1 text-xs text-gold-700">{t("fibre.products", { count: count(f.id) })}</p>
              </div>
            </A>
          ))}
        </div>
      </section>

      <section className="mt-14 grid gap-6 md:grid-cols-2">
        <div className="border-t-2 border-gold bg-linen-50 p-6">
          <RuleBadge rule="manual_review" />
          <h2 className="mt-3 text-2xl">{t("fibre.reviewTitle")}</h2>
          <p className="mt-2 text-sm text-muted">{t("fibre.reviewText")}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {review.map((f) => (
              <li key={f.id}>
                <A to={`/fibre/${f.id}`} className="inline-block border border-linen-300 px-3 py-1.5 text-sm hover:border-forest">{tl(f.name)} · {count(f.id)}</A>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t-2 border-terracotta bg-linen-50 p-6">
          <RuleBadge rule="blocked" />
          <h2 className="mt-3 text-2xl">{t("fibre.blockedTitle")}</h2>
          <p className="mt-2 text-sm text-muted">{t("fibre.blockedText")}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {blocked.map((b) => (
              <li key={b.en} className="border border-terracotta/30 px-3 py-1.5 text-sm text-terracotta line-through decoration-1">{tl(b)}</li>
            ))}
          </ul>
        </div>
      </section>
    </PageContainer>
  );
}
