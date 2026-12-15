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
      { h: { en: "One basket, shipped in one box", nl: "Eén winkelmand, verzonden in één doos" }, p: { en: "Brands consign their curated natural-fibre garments directly to Zand & Zon. You check out once across several brands, and we pick and pack everything into one box with one tracking code.", nl: "Merken geven hun geselecteerde kleding van natuurlijke vezels in consignatie bij Zand & Zon. Je rekent één keer af over meerdere merken heen, en wij pakken alles samen in één doos met één trackingcode." } },
    ],
  },
  faq: {
    title: { en: "Frequently asked questions", nl: "Veelgestelde vragen" },
    intro: { en: "Short, factual answers to the questions we hear most.", nl: "Korte, feitelijke antwoorden op de vragen die we het vaakst krijgen." },
    blocks: [
      {
        faq: [
          { q: { en: "Do items from different brands arrive together?", nl: "Komen artikelen van verschillende merken samen aan?" }, a: { en: "Yes. Brands send curated stock to Zand & Zon on consignment, so we pick and pack your entire order into one box with a single tracking code.", nl: "Ja. Merken sturen hun geselecteerde voorraad op consignatie naar Zand & Zon, dus wij pakken je hele bestelling samen in één doos met één trackingcode." } },
          { q: { en: "How much is shipping?", nl: "Wat kost verzending?" }, a: { en: "Shipping is € 4,95 in the Netherlands and € 6,95 in Belgium for the whole order. Shipping is free when your basket totals € 75,00 or more across all brands.", nl: "Verzending kost € 4,95 in Nederland en € 6,95 in België voor de hele bestelling. Verzending is gratis vanaf € 75,00 in je winkelmand, over alle merken heen." } },
          { q: { en: "Do you sell anything with elastane?", nl: "Verkopen jullie iets met elastaan?" }, a: { en: "No. Products that contain any synthetic fibre, including a few percent of elastane for stretch, cannot be sold on Zand & Zon.", nl: "Nee. Producten met welke synthetische vezel dan ook, ook een paar procent elastaan voor stretch, mogen niet op Zand & Zon verkocht worden." } },
          { q: { en: "What about lyocell, viscose and modal?", nl: "Hoe zit het met lyocell, viscose en modal?" }, a: { en: "These are made from wood pulp. Because production methods differ a lot, we review every product with these fibres manually. Reviewed products show a notice in the fibre composition.", nl: "Deze worden gemaakt van houtpulp. Omdat productiemethoden sterk verschillen, beoordelen we elk product met deze vezels handmatig. Beoordeelde producten tonen een melding bij de vezelsamenstelling." } },
          { q: { en: "How do I return something?", nl: "Hoe retourneer ik iets?" }, a: { en: "Go to your order in your account and choose “Return items”. You have 14 days from delivery. Returns go back to Zand & Zon in one parcel.", nl: "Ga naar je bestelling in je account en kies ‘Artikelen retourneren’. Je hebt 14 dagen vanaf bezorging. Retouren gaan in één pakket terug naar Zand & Zon." } },
          { q: { en: "Which payment methods can I use?", nl: "Welke betaalmethoden kan ik gebruiken?" }, a: { en: "iDEAL | Wero, Bancontact (Belgium), credit and debit cards, PayPal, Apple Pay, Google Pay and Klarna pay later.", nl: "iDEAL | Wero, Bancontact (België), creditcards en debitcards, PayPal, Apple Pay, Google Pay en Klarna achteraf betalen." } },
        ],
      },
    ],
  },
  "shipping-returns": {
    title: { en: "Shipping & returns", nl: "Verzenden & retourneren" },
    intro: { en: "We hold curated consignment stock from every brand and ship each order in one box.", nl: "We houden geselecteerde consignatievoorraad van elk merk en verzenden elke bestelling in één doos." },
    blocks: [
      { h: { en: "Shipping costs", nl: "Verzendkosten" }, list: [
        { en: "Netherlands: € 4,95 per order", nl: "Nederland: € 4,95 per bestelling" },
        { en: "Belgium: € 6,95 per order", nl: "België: € 6,95 per bestelling" },
        { en: "Free shipping on orders of € 75,00 or more across all brands", nl: "Gratis verzending vanaf € 75,00 over alle merken heen" },
      ] },
      { h: { en: "Delivery times", nl: "Levertijden" }, p: { en: "Orders ship from Zand & Zon's stock in 1 to 2 working days with PostNL, DHL, DPD or bpost.", nl: "Bestellingen worden binnen 1 tot 2 werkdagen vanuit onze voorraad verzonden met PostNL, DHL, DPD of bpost." } },
      { h: { en: "Tracking", nl: "Track & trace" }, p: { en: "As soon as your box ships, its tracking code appears in your account and you receive a notification. Ordered as a guest? Use the “Track order” page with your order number and email.", nl: "Zodra je pakket verzonden is, verschijnt de trackingcode in je account en ontvang je een melding. Besteld als gast? Gebruik de pagina ‘Bestelling volgen’ met je bestelnummer en e-mailadres." } },
      { h: { en: "Returns", nl: "Retourneren" }, list: [
        { en: "You have 14 days from the day your parcel is delivered (EU right of withdrawal)", nl: "Je hebt 14 dagen vanaf de dag dat je pakket is bezorgd (Europees herroepingsrecht)" },
        { en: "Start a return from your account in a few steps", nl: "Start in een paar stappen een retour vanuit je account" },
        { en: "Send items back to Zand & Zon in one parcel", nl: "Stuur artikelen in één pakket terug naar Zand & Zon" },
        { en: "Your refund follows once we have received and inspected the items", nl: "Je terugbetaling volgt zodra wij de artikelen hebben ontvangen en gecontroleerd" },
      ] },
    ],
  },
  privacy: {
    title: { en: "Privacy policy", nl: "Privacybeleid" },
    intro: { en: "This is a demo text for the prototype. The production policy will be written with legal advice under the GDPR.", nl: "Dit is een demotekst voor het prototype. Het definitieve beleid wordt met juridisch advies opgesteld volgens de AVG." },
    blocks: [
      { h: { en: "What we store", nl: "Wat we bewaren" }, p: { en: "Your name, email address, addresses, orders and preferences, only to process your orders and run your account. In this demo, everything is stored only in your own browser.", nl: "Je naam, e-mailadres, adressen, bestellingen en voorkeuren, alleen om je bestellingen te verwerken en je account te beheren. In deze demo wordt alles alleen in je eigen browser opgeslagen." } },
      { h: { en: "Shipping carriers", nl: "Vervoerders" }, p: { en: "We share your name and delivery address only with the carrier that delivers your parcel. Brands receive anonymised monthly sales reports.", nl: "We delen je naam en bezorgadres alleen met de vervoerder die je pakket bezorgt. Merken ontvangen geanonimiseerde maandelijkse verkooprapporten." } },
      { h: { en: "Your rights", nl: "Jouw rechten" }, p: { en: "You can download your data and delete your account at any time under “Privacy & data” in your account.", nl: "Je kunt je gegevens downloaden en je account op elk moment verwijderen onder ‘Privacy & gegevens’ in je account." } },
    ],
  },
  terms: {
    title: { en: "Terms and conditions", nl: "Algemene voorwaarden" },
    intro: { en: "This is a demo text for the prototype. The production terms will be drafted with legal advice.", nl: "Dit is een demotekst voor het prototype. De definitieve voorwaarden worden met juridisch advies opgesteld." },
    blocks: [
      { h: { en: "Retailer", nl: "Verkoper" }, p: { en: "Zand & Zon sells curated consignment clothing as one retailer and handles checkout, packing, shipping and returns.", nl: "Zand & Zon verkoopt geselecteerde consignatiekleding als één verkoper en verzorgt betaling, verpakking, verzending en retouren." } },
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
