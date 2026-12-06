"use client";

import { useApp } from "@/components/app/context";
import { Breadcrumbs, PageContainer } from "@/components/shop/common";
import type { L } from "@/lib/types";

type Block = { h?: L; p?: L; list?: L[] } | { faq: { q: L; a: L }[] };

interface InfoContent {
  title: L;
  intro: L;
  blocks: Block[];
}

export const INFO_PAGES: Record<"about" | "faq" | "shipping-returns" | "privacy" | "terms", InfoContent> = {
  about: {
    title: { en: "About Zand & Zon", nl: "Over Zand & Zon" },
    intro: {
      en: "Zand & Zon means “Sand & Sun”. We are a curated marketplace for clothing made from natural fibres, for shoppers in the Netherlands and Belgium.",
      nl: "Zand & Zon betekent “zand en zon”. We zijn een zorgvuldig samengestelde marktplaats voor kleding van natuurlijke vezels, voor shoppers in Nederland en België.",
    },
    blocks: [
      { h: { en: "Why we exist", nl: "Waarom we bestaan" }, p: { en: "Finding clothing without polyester takes hours of reading labels across dozens of webshops. We bring vetted brands together in one place, so you can shop by material and trust what you read.", nl: "Kleding zonder polyester vinden kost uren labels lezen in tientallen webshops. Wij brengen gecontroleerde merken samen op één plek, zodat je kunt shoppen op materiaal en kunt vertrouwen op wat je leest." } },
      { h: { en: "Natural fibres only", nl: "Alleen natuurlijke vezels" }, p: { en: "Every product lists its full fibre composition, adding up to 100%. Products with synthetic fibres such as polyester, nylon, acrylic or elastane are never sold, not even as a small percentage.", nl: "Elk product vermeldt de volledige vezelsamenstelling, samen 100%. Producten met synthetische vezels zoals polyester, nylon, acryl of elastaan worden nooit verkocht, ook niet als klein percentage." } },
      { h: { en: "Verified brands", nl: "Geverifieerde merken" }, p: { en: "Before a brand can sell on Zand & Zon, we check its certificates, production and fibre data. Certificates are shown with their number and expiry date, and we follow up when they need renewing.", nl: "Voordat een merk op Zand & Zon mag verkopen, controleren we certificaten, productie en vezeldata. Certificaten tonen we met nummer en vervaldatum, en we volgen op wanneer ze verlengd moeten worden." } },
      { h: { en: "One basket, brands ship directly", nl: "Eén winkelmand, merken verzenden zelf" }, p: { en: "You check out once, even when you buy from several brands. Each brand then packs and ships its own parcel directly to you, with its own tracking code.", nl: "Je rekent één keer af, ook als je bij meerdere merken koopt. Elk merk pakt en verstuurt daarna zijn eigen pakket rechtstreeks naar jou, met een eigen trackingcode." } },
    ],
  },
  faq: {
    title: { en: "Frequently asked questions", nl: "Veelgestelde vragen" },
    intro: { en: "Short, factual answers to the questions we hear most.", nl: "Korte, feitelijke antwoorden op de vragen die we het vaakst krijgen." },
    blocks: [
      {
        faq: [
          { q: { en: "Why do I receive several parcels?", nl: "Waarom ontvang ik meerdere pakketten?" }, a: { en: "Each brand ships its own items directly from its studio or warehouse. An order from three brands arrives as three parcels, each with its own tracking code in your account.", nl: "Elk merk verstuurt zijn eigen artikelen rechtstreeks vanuit zijn studio of magazijn. Een bestelling bij drie merken komt als drie pakketten, elk met een eigen trackingcode in je account." } },
          { q: { en: "How much is shipping?", nl: "Wat kost verzending?" }, a: { en: "Shipping is € 4,95 per parcel in the Netherlands and € 6,95 in Belgium. Shipping from a brand is free when your items from that brand total € 75,00 or more.", nl: "Verzending kost € 4,95 per pakket in Nederland en € 6,95 in België. Verzending door een merk is gratis als je artikelen van dat merk samen € 75,00 of meer kosten." } },
          { q: { en: "Do you sell anything with elastane?", nl: "Verkopen jullie iets met elastaan?" }, a: { en: "No. Products that contain any synthetic fibre, including a few percent of elastane for stretch, cannot be sold on Zand & Zon.", nl: "Nee. Producten met welke synthetische vezel dan ook, ook een paar procent elastaan voor stretch, mogen niet op Zand & Zon verkocht worden." } },
          { q: { en: "What about lyocell, viscose and modal?", nl: "Hoe zit het met lyocell, viscose en modal?" }, a: { en: "These are made from wood pulp. Because production methods differ a lot, we review every product with these fibres manually. Reviewed products show a notice in the fibre composition.", nl: "Deze worden gemaakt van houtpulp. Omdat productiemethoden sterk verschillen, beoordelen we elk product met deze vezels handmatig. Beoordeelde producten tonen een melding bij de vezelsamenstelling." } },
          { q: { en: "How do I return something?", nl: "Hoe retourneer ik iets?" }, a: { en: "Go to your order in your account and choose “Return items” for the parcel. You have 14 days from delivery. The return goes back to the brand that shipped it.", nl: "Ga naar je bestelling in je account en kies ‘Artikelen retourneren’ bij het pakket. Je hebt 14 dagen vanaf bezorging. De retour gaat terug naar het merk dat het verzonden heeft." } },
          { q: { en: "Which payment methods can I use?", nl: "Welke betaalmethoden kan ik gebruiken?" }, a: { en: "iDEAL | Wero, Bancontact (Belgium), credit and debit cards, PayPal and Klarna pay later.", nl: "iDEAL | Wero, Bancontact (België), creditcards en debitcards, PayPal en Klarna achteraf betalen." } },
        ],
      },
    ],
  },
  "shipping-returns": {
    title: { en: "Shipping & returns", nl: "Verzenden & retourneren" },
    intro: { en: "Every brand ships directly to you. Here's what that means for delivery and returns.", nl: "Elk merk verzendt rechtstreeks naar jou. Dit betekent dat voor bezorging en retouren." },
    blocks: [
      { h: { en: "Shipping costs", nl: "Verzendkosten" }, list: [
        { en: "Netherlands: € 4,95 per parcel", nl: "Nederland: € 4,95 per pakket" },
        { en: "Belgium: € 6,95 per parcel", nl: "België: € 6,95 per pakket" },
        { en: "Free shipping from a brand when your items from that brand total € 75,00 or more", nl: "Gratis verzending door een merk vanaf € 75,00 aan artikelen van dat merk" },
      ] },
      { h: { en: "Delivery times", nl: "Levertijden" }, p: { en: "Each brand shows its own delivery time on the product page, usually 1 to 5 working days. Carriers include PostNL, DHL, DPD and bpost.", nl: "Elk merk toont zijn eigen levertijd op de productpagina, meestal 1 tot 5 werkdagen. Vervoerders zijn onder andere PostNL, DHL, DPD en bpost." } },
      { h: { en: "Tracking", nl: "Track & trace" }, p: { en: "As soon as a brand ships, its tracking code appears in your account and you receive a notification. Ordered as a guest? Use the “Track order” page with your order number and email.", nl: "Zodra een merk verzendt, verschijnt de trackingcode in je account en ontvang je een melding. Besteld als gast? Gebruik de pagina ‘Bestelling volgen’ met je bestelnummer en e-mailadres." } },
      { h: { en: "Returns", nl: "Retourneren" }, list: [
        { en: "You have 14 days from the day each parcel is delivered (EU right of withdrawal)", nl: "Je hebt 14 dagen vanaf de dag dat elk pakket is bezorgd (Europees herroepingsrecht)" },
        { en: "Start a return from your account, per parcel", nl: "Start een retour vanuit je account, per pakket" },
        { en: "Send items back to the brand that shipped them", nl: "Stuur artikelen terug naar het merk dat ze verzonden heeft" },
        { en: "Your refund follows once the brand has received the items", nl: "Je terugbetaling volgt zodra het merk de artikelen heeft ontvangen" },
      ] },
    ],
  },
  privacy: {
    title: { en: "Privacy policy", nl: "Privacybeleid" },
    intro: { en: "This is a demo text for the prototype. The production policy will be written with legal advice under the GDPR.", nl: "Dit is een demotekst voor het prototype. Het definitieve beleid wordt met juridisch advies opgesteld volgens de AVG." },
    blocks: [
      { h: { en: "What we store", nl: "Wat we bewaren" }, p: { en: "Your name, email address, addresses, orders and preferences, only to process your orders and run your account. In this demo, everything is stored only in your own browser.", nl: "Je naam, e-mailadres, adressen, bestellingen en voorkeuren, alleen om je bestellingen te verwerken en je account te beheren. In deze demo wordt alles alleen in je eigen browser opgeslagen." } },
      { h: { en: "Sharing with brands", nl: "Delen met merken" }, p: { en: "Brands receive the name and address needed to ship your parcel. They may not use it for marketing.", nl: "Merken ontvangen de naam en het adres die nodig zijn om je pakket te verzenden. Ze mogen deze niet voor marketing gebruiken." } },
      { h: { en: "Your rights", nl: "Jouw rechten" }, p: { en: "You can download your data and delete your account at any time under “Privacy & data” in your account.", nl: "Je kunt je gegevens downloaden en je account op elk moment verwijderen onder ‘Privacy & gegevens’ in je account." } },
    ],
  },
  terms: {
    title: { en: "Terms and conditions", nl: "Algemene voorwaarden" },
    intro: { en: "This is a demo text for the prototype. The production terms will be drafted with legal advice.", nl: "Dit is een demotekst voor het prototype. De definitieve voorwaarden worden met juridisch advies opgesteld." },
    blocks: [
      { h: { en: "Marketplace", nl: "Marktplaats" }, p: { en: "Zand & Zon operates the marketplace and handles payment. Each brand is the seller of its own products and is responsible for shipping them.", nl: "Zand & Zon beheert de marktplaats en verwerkt de betaling. Elk merk is de verkoper van zijn eigen producten en is verantwoordelijk voor de verzending." } },
      { h: { en: "Right of withdrawal", nl: "Herroepingsrecht" }, p: { en: "You may withdraw from a purchase within 14 days of receiving the parcel, without giving a reason.", nl: "Je mag een aankoop binnen 14 dagen na ontvangst van het pakket herroepen, zonder opgave van reden." } },
      { h: { en: "Prices", nl: "Prijzen" }, p: { en: "All prices are in euros and include 21% VAT.", nl: "Alle prijzen zijn in euro's en inclusief 21% btw." } },
    ],
  },
};

export function InfoPage({ page }: { page: keyof typeof INFO_PAGES }) {
  const { t, tl } = useApp();
  const c = INFO_PAGES[page];
  return (
    <PageContainer className="pt-6 md:pt-8">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: tl(c.title) }]} />
        <h1 className="text-5xl md:text-6xl">{tl(c.title)}</h1>
        <p className="mt-4 text-lg text-muted">{tl(c.intro)}</p>
        <div className="prose-zz mt-8">
          {c.blocks.map((b, i) =>
            "faq" in b ? (
              <div key={i} className="divide-y divide-linen-300 border-y border-linen-300">
                {b.faq.map((f) => (
                  <details key={f.q.en} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                      {tl(f.q)}
                      <span className="text-xl transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 !mb-0 text-muted">{tl(f.a)}</p>
                  </details>
                ))}
              </div>
            ) : (
              <section key={i}>
                {b.h && <h2>{tl(b.h)}</h2>}
                {b.p && <p>{tl(b.p)}</p>}
                {b.list && (
                  <ul>
                    {b.list.map((li) => (
                      <li key={li.en}>{tl(li)}</li>
                    ))}
                  </ul>
                )}
              </section>
            ),
          )}
        </div>
      </div>
    </PageContainer>
  );
}
