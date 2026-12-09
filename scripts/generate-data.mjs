// Generates data/products.json and all SVG artwork in public/assets.
// Run with: node scripts/generate-data.mjs
// Deterministic (seeded RNG), so re-running gives the same output.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const brands = readJson("data/brands.json");
const fibres = readJson("data/fibres.json");
const colours = readJson("data/colours.json");
const categories = readJson("data/categories.json");
// Product photo manifest: { [productId]: [{ file, source, photo, photographer, profile, alt }] }
const photos = readJson("data/product-photos.json");

const out = (p, content) => {
  const full = join(root, p);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261206);

// ---------------------------------------------------------------------------
// Product list
// [brand, gender, category, shape, nameEn, nameNl, price, compareAt, colours, fibres, isNew]
// fibres: [[fibreId, percentage], ...]
// ---------------------------------------------------------------------------
const L = "b-linnenhuis", W = "b-atelier-wol", H = "b-hennep-co", S = "b-seda-lisboa",
  K = "b-kasjmier-noord", B = "b-boomwol-studio", R = "b-ramie-atelier", A = "b-alpaca-andes";

const list = [
  // Women
  [L, "women", "shirts", "shirt", "Relaxed linen shirt", "Relaxed linnen blouse", 89, null, ["sand", "white"], [["linen", 100]], true],
  [L, "women", "dresses", "dress", "Linen wrap dress", "Linnen wikkeljurk", 139, null, ["terracotta", "sage"], [["linen", 100]], true],
  [L, "women", "trousers", "trousers", "Wide-leg linen trousers", "Wijde linnen broek", 99, null, ["ecru", "black"], [["linen", 100]], false],
  [L, "women", "shirts", "shirt", "Cropped linen shirt", "Korte linnen blouse", 79, 95, ["blue", "white"], [["linen", 100]], false],
  [L, "women", "skirts", "skirt", "Linen midi skirt", "Linnen midirok", 85, null, ["oat", "olive"], [["linen", 100]], false],
  [L, "women", "jumpsuits", "jumpsuit", "Linen utility jumpsuit", "Linnen utility jumpsuit", 149, null, ["sage", "sand"], [["linen", 100]], false],
  [W, "women", "knitwear", "knit", "Merino crew-neck sweater", "Merino trui met ronde hals", 129, null, ["oat", "forest", "charcoal"], [["merino", 100]], true],
  [W, "women", "cardigans", "cardigan", "Chunky wool cardigan", "Grofgebreid wollen vest", 169, null, ["ecru", "camel"], [["wool", 100]], false],
  [W, "women", "knitwear", "knit", "Ribbed merino turtleneck", "Geribde merino col", 119, null, ["black", "rose"], [["merino", 100]], false],
  [H, "women", "trousers", "trousers", "Hemp straight trousers", "Rechte hennep broek", 109, null, ["olive", "sand"], [["hemp", 55], ["organic-cotton", 45]], false],
  [H, "women", "outerwear", "jacket", "Hemp chore jacket", "Hennep workerjack", 159, null, ["forest", "ecru"], [["hemp", 100]], true],
  [H, "women", "shorts", "shorts", "Hemp drawstring shorts", "Hennep short met trekkoord", 65, 79, ["sand", "terracotta"], [["hemp", 55], ["organic-cotton", 45]], false],
  [S, "women", "shirts", "shirt", "Sand-washed silk shirt", "Zandgewassen zijden blouse", 189, null, ["ecru", "sage", "black"], [["silk", 100]], false],
  [S, "women", "dresses", "slipdress", "Silk slip dress", "Zijden slipdress", 219, null, ["rose", "black"], [["silk", 100]], true],
  [S, "women", "skirts", "skirt", "Silk-linen bias skirt", "Schuin geknipte rok van zijde en linnen", 149, null, ["sand", "olive"], [["silk", 55], ["linen", 45]], false],
  [S, "women", "sleepwear", "pyjama", "Silk pyjama set", "Zijden pyjamaset", 249, 289, ["ecru", "navy"], [["silk", 100]], false],
  [K, "women", "knitwear", "knit", "Cashmere V-neck sweater", "Kasjmier trui met V-hals", 229, null, ["camel", "grey", "rose"], [["cashmere", 100]], false],
  [K, "women", "accessories", "scarf", "Cashmere scarf", "Kasjmier sjaal", 119, null, ["oat", "charcoal", "rust"], [["cashmere", 100]], false],
  [K, "women", "cardigans", "cardigan", "Cashmere-wool cardigan", "Vest van kasjmier en wol", 199, null, ["navy", "oat"], [["wool", 70], ["cashmere", 30]], true],
  [B, "women", "t-shirts", "tee", "Organic cotton boxy T-shirt", "Boxy T-shirt van biologisch katoen", 39, null, ["white", "black", "sage"], [["organic-cotton", 100]], false],
  [B, "women", "loungewear", "joggers", "Organic cotton lounge trousers", "Loungebroek van biologisch katoen", 69, null, ["oat", "charcoal"], [["organic-cotton", 100]], false],
  [B, "women", "sleepwear", "pyjama", "Organic cotton pyjama set", "Pyjamaset van biologisch katoen", 89, null, ["white", "blue"], [["organic-cotton", 100]], false],
  [B, "women", "t-shirts", "longtee", "Modal-cotton long-sleeve top", "Longsleeve van modal en katoen", 49, null, ["black", "rose"], [["organic-cotton", 60], ["modal", 40]], false],
  [R, "women", "blazers", "blazer", "Unlined ramie blazer", "Ongevoerde blazer van ramee", 239, null, ["sand", "black"], [["ramie", 100]], true],
  [R, "women", "trousers", "trousers", "Ramie-linen pleated trousers", "Bandplooibroek van ramee en linnen", 159, null, ["ecru", "navy"], [["ramie", 60], ["linen", 40]], false],
  [R, "women", "dresses", "shirtdress", "Lyocell-linen shirt dress", "Hemdjurk van lyocell en linnen", 179, null, ["olive", "blue"], [["linen", 70], ["lyocell", 30]], false],
  [A, "women", "knitwear", "knit", "Baby alpaca sweater", "Trui van baby alpaca", 179, null, ["oat", "rust", "grey"], [["alpaca", 100]], false],
  [A, "women", "cardigans", "cardigan", "Alpaca-merino long cardigan", "Lang vest van alpaca en merino", 209, null, ["camel", "charcoal"], [["alpaca", 70], ["merino", 30]], true],
  [A, "women", "accessories", "beanie", "Alpaca rib beanie", "Geribde alpaca muts", 49, null, ["rust", "oat", "forest"], [["alpaca", 100]], false],
  [L, "women", "sleepwear", "nightdress", "Linen nightdress", "Linnen nachthemd", 95, null, ["white", "rose"], [["linen", 100]], false],
  // Men
  [L, "men", "shirts", "shirt", "Classic linen shirt", "Klassiek linnen overhemd", 95, null, ["white", "blue", "sand"], [["linen", 100]], true],
  [L, "men", "shirts", "campshirt", "Linen camp-collar shirt", "Linnen overhemd met reverskraag", 89, null, ["olive", "terracotta"], [["linen", 100]], false],
  [L, "men", "trousers", "trousers", "Linen drawstring trousers", "Linnen broek met trekkoord", 105, null, ["sand", "navy"], [["linen", 100]], false],
  [L, "men", "shorts", "shorts", "Linen shorts", "Linnen short", 69, 79, ["ecru", "olive"], [["linen", 100]], false],
  [W, "men", "knitwear", "knit", "Lambswool crew-neck sweater", "Lamswollen trui met ronde hals", 139, null, ["forest", "navy", "oat"], [["wool", 100]], false],
  [W, "men", "cardigans", "cardigan", "Merino shawl-collar cardigan", "Merino vest met sjaalkraag", 179, null, ["charcoal", "camel"], [["merino", 100]], false],
  [W, "men", "outerwear", "jacket", "Boiled wool overshirt", "Overshirt van gekookte wol", 199, null, ["brown", "navy"], [["wool", 100]], true],
  [W, "men", "accessories", "beanie", "Merino rib beanie", "Geribde merino muts", 39, null, ["forest", "charcoal", "rust"], [["merino", 100]], false],
  [H, "men", "trousers", "trousers", "Hemp work trousers", "Hennep werkbroek", 119, null, ["olive", "black", "sand"], [["hemp", 100]], true],
  [H, "men", "shirts", "shirt", "Hemp-cotton oxford shirt", "Oxford overhemd van hennep en katoen", 99, null, ["blue", "white"], [["hemp", 50], ["organic-cotton", 50]], false],
  [H, "men", "outerwear", "coat", "Hemp canvas field jacket", "Veldjas van hennep canvas", 189, 219, ["olive", "sand"], [["hemp", 100]], false],
  [H, "men", "t-shirts", "tee", "Hemp-cotton pocket T-shirt", "T-shirt met borstzak van hennep en katoen", 45, null, ["ecru", "forest", "black"], [["hemp", 55], ["organic-cotton", 45]], false],
  [S, "men", "shirts", "campshirt", "Silk-linen resort shirt", "Resortoverhemd van zijde en linnen", 169, null, ["sand", "navy"], [["silk", 50], ["linen", 50]], false],
  [S, "men", "sleepwear", "pyjama", "Silk pyjama shirt", "Zijden pyjamashirt", 179, null, ["navy", "ecru"], [["silk", 100]], false],
  [K, "men", "knitwear", "knit", "Cashmere crew-neck sweater", "Kasjmier trui met ronde hals", 249, null, ["grey", "navy", "camel"], [["cashmere", 100]], true],
  [K, "men", "loungewear", "hoodie", "Cashmere hoodie", "Kasjmier hoodie", 289, null, ["charcoal", "oat"], [["cashmere", 100]], false],
  [K, "men", "accessories", "scarf", "Cashmere-wool scarf", "Sjaal van kasjmier en wol", 99, null, ["navy", "camel"], [["cashmere", 50], ["wool", 50]], false],
  [B, "men", "t-shirts", "tee", "Organic cotton heavy T-shirt", "Zwaar T-shirt van biologisch katoen", 42, null, ["white", "black", "navy", "sage"], [["organic-cotton", 100]], false],
  [B, "men", "loungewear", "sweatshirt", "Organic cotton sweatshirt", "Sweater van biologisch katoen", 79, null, ["grey", "forest", "oat"], [["organic-cotton", 100]], false],
  [B, "men", "sleepwear", "joggers", "Organic cotton pyjama trousers", "Pyjamabroek van biologisch katoen", 55, null, ["blue", "charcoal"], [["organic-cotton", 100]], false],
  [B, "men", "loungewear", "joggers", "Organic cotton joggers", "Joggingbroek van biologisch katoen", 75, 85, ["charcoal", "oat"], [["organic-cotton", 100]], false],
  [R, "men", "blazers", "blazer", "Ramie travel blazer", "Reisblazer van ramee", 259, null, ["navy", "sand"], [["ramie", 100]], false],
  [R, "men", "trousers", "trousers", "Ramie pleated trousers", "Ramee bandplooibroek", 149, null, ["ecru", "charcoal"], [["ramie", 100]], false],
  [R, "men", "shirts", "shirt", "Ramie-linen band-collar shirt", "Overhemd met opstaande kraag van ramee en linnen", 129, null, ["white", "sage"], [["ramie", 55], ["linen", 45]], true],
  [A, "men", "knitwear", "knit", "Alpaca cable sweater", "Alpaca kabeltrui", 199, null, ["ecru", "brown"], [["alpaca", 100]], false],
  [A, "men", "accessories", "scarf", "Alpaca blanket scarf", "Alpaca omslagsjaal", 89, null, ["grey", "camel"], [["alpaca", 100]], false],
  [A, "men", "cardigans", "cardigan", "Alpaca zip cardigan", "Alpaca vest met rits", 219, null, ["charcoal", "oat"], [["alpaca", 80], ["merino", 20]], false],
  [L, "men", "outerwear", "jacket", "Linen overshirt", "Linnen overshirt", 129, null, ["sage", "black"], [["linen", 100]], true],
  [H, "men", "shorts", "shorts", "Hemp chino shorts", "Hennep chinoshort", 69, null, ["sand", "navy"], [["hemp", 55], ["organic-cotton", 45]], false],
  [S, "men", "t-shirts", "tee", "Silk-cotton knit T-shirt", "Gebreid T-shirt van zijde en katoen", 99, null, ["ecru", "black"], [["organic-cotton", 70], ["silk", 30]], false],
];

const fibreOrigin = {
  linen: ["Belgium", "France"],
  "organic-cotton": ["India", "Turkey"],
  hemp: ["France"],
  ramie: ["China"],
  wool: ["Uruguay"],
  merino: ["South Africa"],
  cashmere: ["Mongolia"],
  alpaca: ["Peru"],
  silk: ["China"],
  lyocell: ["Austria"],
  modal: ["Austria"],
};
const madeIn = {
  [L]: "Portugal", [W]: "Belgium", [H]: "Portugal", [S]: "Portugal",
  [K]: "United Kingdom", [B]: "Portugal", [R]: "France", [A]: "Peru",
};

const careByFibre = {
  linen: { en: "Machine wash at 30 °C on a gentle cycle. Line dry. Iron while slightly damp, or wear the creases.", nl: "Machinewas op 30 °C, fijnwasprogramma. Aan de lijn drogen. Strijken terwijl het nog licht vochtig is, of draag de kreukels." },
  "organic-cotton": { en: "Machine wash at 30 °C with similar colours. Do not tumble dry. Iron on medium heat.", nl: "Machinewas op 30 °C met gelijke kleuren. Niet in de droger. Strijken op middelhoge temperatuur." },
  hemp: { en: "Machine wash at 30 °C. Line dry. Softens with every wash.", nl: "Machinewas op 30 °C. Aan de lijn drogen. Wordt zachter bij elke wasbeurt." },
  ramie: { en: "Machine wash at 30 °C on a gentle cycle or dry clean. Iron while damp.", nl: "Machinewas op 30 °C, fijnwasprogramma, of stomen. Vochtig strijken." },
  wool: { en: "Air between wears. Hand wash cold with wool detergent and dry flat.", nl: "Lucht tussen het dragen door. Koud met de hand wassen met wolwasmiddel en liggend drogen." },
  merino: { en: "Air between wears. Machine wash on the wool cycle at 30 °C and dry flat.", nl: "Lucht tussen het dragen door. Machinewas op het wolprogramma op 30 °C en liggend drogen." },
  cashmere: { en: "Hand wash cold with a mild wool detergent. Do not wring. Dry flat. Store folded.", nl: "Koud met de hand wassen met mild wolwasmiddel. Niet uitwringen. Liggend drogen. Opgevouwen bewaren." },
  alpaca: { en: "Air between wears. Hand wash cold and dry flat away from direct heat.", nl: "Lucht tussen het dragen door. Koud met de hand wassen en liggend drogen, uit de buurt van warmte." },
  silk: { en: "Hand wash cold or machine wash on the silk cycle in a laundry bag. Dry in the shade. Iron on low heat, inside out.", nl: "Koud met de hand wassen of in een waszak op het zijdeprogramma. In de schaduw drogen. Binnenstebuiten strijken op lage temperatuur." },
};

const fitByCategory = {
  shirts: { en: "Relaxed fit with a straight hem that can be worn tucked or loose.", nl: "Ruime pasvorm met een rechte zoom, in of over de broek te dragen." },
  "t-shirts": { en: "Regular fit, medium weight, with a ribbed neckline that keeps its shape.", nl: "Normale pasvorm, middelzwaar, met een geribde hals die in vorm blijft." },
  knitwear: { en: "Regular fit with ribbed cuffs and hem. Falls just below the hip.", nl: "Normale pasvorm met geribde boorden. Valt net onder de heup." },
  cardigans: { en: "Easy fit, long enough to layer over shirts and dresses.", nl: "Losse pasvorm, lang genoeg om over blouses en jurken te dragen." },
  trousers: { en: "High-rise waist, straight leg, with side and back pockets.", nl: "Hoge taille, rechte pijp, met steekzakken en achterzakken." },
  shorts: { en: "Mid-thigh length with an elasticated drawstring waist.", nl: "Halverwege de dij, met een elastische tailleband en trekkoord." },
  dresses: { en: "Midi length with a defined waist and side pockets.", nl: "Midilengte met een getailleerde taille en steekzakken." },
  skirts: { en: "Midi length with a flat front waistband and a concealed side zip.", nl: "Midilengte met een vlakke tailleband en een verborgen rits opzij." },
  jumpsuits: { en: "Relaxed fit with a tie belt, chest pockets and tapered legs.", nl: "Ruime pasvorm met strikceintuur, borstzakken en taps toelopende pijpen." },
  outerwear: { en: "Boxy fit designed for layering, with patch pockets.", nl: "Rechte pasvorm om over andere lagen te dragen, met opgestikte zakken." },
  blazers: { en: "Unlined and unstructured, with soft shoulders and patch pockets.", nl: "Ongevoerd en ongestructureerd, met zachte schouders en opgestikte zakken." },
  loungewear: { en: "Relaxed fit for home and weekend, with soft ribbed details.", nl: "Ruime pasvorm voor thuis en het weekend, met zachte geribde details." },
  sleepwear: { en: "Loose fit with piped edges and mother-of-pearl buttons.", nl: "Ruime pasvorm met biesjes en parelmoeren knopen." },
  accessories: { en: "One size. Generous dimensions for wrapping or folding.", nl: "One size. Ruim bemeten om om te slaan of te vouwen." },
};

const sizesFor = (gender, cat) =>
  cat === "accessories" ? ["One size"] : gender === "women" ? ["XS", "S", "M", "L", "XL"] : ["S", "M", "L", "XL", "XXL"];

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const fibreById = Object.fromEntries(fibres.map((f) => [f.id, f]));
const colourById = Object.fromEntries(colours.map((c) => [c.id, c]));
const brandById = Object.fromEntries(brands.map((b) => [b.id, b]));

function compositionText(fs, lang) {
  return fs
    .map(([id, pct]) => `${pct}% ${fibreById[id].name[lang].toLowerCase()}`)
    .join(lang === "en" ? " and " : " en ");
}

const products = list.map((row, i) => {
  const [brandId, gender, categoryId, shape, nameEn, nameNl, price, compareAt, cols, fs, isNew] = row;
  const n = String(i + 1).padStart(3, "0");
  const id = `p-${n}`;
  const brand = brandById[brandId];
  const slug = `${slugify(nameEn)}-${cols[0]}`;
  const sizes = sizesFor(gender, categoryId);
  const soldOut = id === "p-030";
  const variants = [];
  for (const c of cols) {
    for (const size of sizes) {
      let stock = Math.floor(rand() * 13);
      if (rand() < 0.13) stock = 0;
      else if (rand() < 0.12) stock = 1 + Math.floor(rand() * 2);
      if (soldOut) stock = 0;
      variants.push({ sku: `${id}-${c}-${slugify(size)}`, colour: c, size, stock });
    }
  }
  // Demo scenario guarantees: linen shirts in size M are available; p-001 sand/M sold out (as in the PRD example).
  for (const v of variants) {
    if (["p-001", "p-004", "p-031", "p-032"].includes(id) && v.size === "M") v.stock = Math.max(v.stock, 4);
  }
  if (id === "p-001") variants.find((v) => v.sku === "p-001-sand-m").stock = 0;
  if (id === "p-007") variants.forEach((v) => (v.stock = v.size === "M" ? 2 : Math.min(v.stock, 2))); // low stock example

  const productFibres = fs.map(([fibreId, percentage], k) => ({
    fibreId,
    percentage,
    origin: fibreOrigin[fibreId][(i + k) % fibreOrigin[fibreId].length],
  }));
  const mainFibre = fs[0][0];
  const total = fs.reduce((s, f) => s + f[1], 0);
  if (total !== 100) throw new Error(`${id} fibres total ${total}`);

  // Certifications: brand certificates that apply to this product's fibres.
  const brandCerts = brand.certifications.map((c) => c.certId);
  const pct = (fid) => fs.filter((f) => f[0] === fid).reduce((s, f) => s + f[1], 0);
  const certs = [];
  if (brandCerts.includes("european-flax") && pct("linen") >= 40) certs.push("european-flax");
  if (brandCerts.includes("gots") && pct("organic-cotton") + pct("hemp") >= 70) certs.push("gots");
  if (brandCerts.includes("rws") && pct("wool") + pct("merino") >= 50) certs.push("rws");
  if (brandCerts.includes("oeko-tex-100")) certs.push("oeko-tex-100");
  if (brandCerts.includes("fair-wear")) certs.push("fair-wear");

  const careKey = fs.find(([fid]) => careByFibre[fid])?.[0] ?? "organic-cotton";
  const fit = fitByCategory[categoryId];
  const main = fibreById[mainFibre];
  const description = {
    en: `Made by ${brand.name} from ${compositionText(fs, "en")}. ${main.short.en} ${fit.en}`,
    nl: `Gemaakt door ${brand.name} van ${compositionText(fs, "nl")}. ${main.short.nl} ${fit.nl}`,
  };

  const createdDaysAgo = isNew ? 3 + Math.floor(rand() * 20) : 30 + Math.floor(rand() * 200);
  const createdAt = new Date(Date.UTC(2026, 11, 6) - createdDaysAgo * 86400000).toISOString();

  return {
    id,
    slug,
    brandId,
    gender,
    categoryId,
    name: { en: nameEn, nl: nameNl },
    description,
    price: price * 100,
    compareAtPrice: compareAt ? compareAt * 100 : null,
    // Real photos (data/product-photos.json, Unsplash) when available; generated SVG otherwise.
    images: photos[id]?.map((ph) => ph.file) ?? [1, 2, 3].map((k) => `/assets/products/${id}-${k}.svg`),
    colours: cols,
    variants,
    fibres: productFibres,
    care: careByFibre[careKey],
    certifications: certs,
    madeIn: madeIn[brandId],
    isNew,
    createdAt,
    popularity: Math.round(rand() * 1000),
    sizeChart: categoryId === "accessories" ? "one-size" : gender,
    _shape: shape,
  };
});

// ---------------------------------------------------------------------------
// SVG artwork
// ---------------------------------------------------------------------------
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  r = f(r); g = f(g); b = f(b);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
const isDark = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
};

// Fabric texture pattern per fibre. `ink` is the line colour.
function texturePattern(id, fibre, ink, scale = 1) {
  const s = (v) => (v * scale).toFixed(2);
  const r = rng(fibre.length * 997 + Math.round(scale * 10));
  switch (fibre) {
    case "linen":
    case "ramie": {
      let lines = "";
      for (let k = 0; k < 9; k++) {
        const y = (k * 4.4 + r() * 2).toFixed(1);
        lines += `<line x1="0" y1="${y}" x2="40" y2="${y}" stroke="${ink}" stroke-width="${(0.3 + r() * 1.1).toFixed(2)}" opacity="${(0.04 + r() * 0.16).toFixed(2)}"/>`;
        const x = (k * 4.4 + r() * 2).toFixed(1);
        lines += `<line x1="${x}" y1="0" x2="${x}" y2="40" stroke="${ink}" stroke-width="${(0.3 + r() * 0.6).toFixed(2)}" opacity="${(0.03 + r() * 0.1).toFixed(2)}"/>`;
      }
      if (fibre === "ramie") lines += `<rect width="40" height="40" fill="url(#sheen)" opacity="0.25"/>`;
      return `<pattern id="${id}" width="${s(40)}" height="${s(40)}" patternUnits="userSpaceOnUse"><g transform="scale(${scale})">${lines}</g></pattern>`;
    }
    case "organic-cotton":
    case "lyocell":
    case "modal":
    case "viscose": {
      let lines = "";
      for (let k = -2; k < 8; k++) lines += `<line x1="${k * 6}" y1="0" x2="${k * 6 + 30}" y2="30" stroke="${ink}" stroke-width="0.7" opacity="0.13"/>`;
      return `<pattern id="${id}" width="${s(30)}" height="${s(30)}" patternUnits="userSpaceOnUse"><g transform="scale(${scale})">${lines}</g></pattern>`;
    }
    case "hemp": {
      let cells = "";
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          const vertical = (x + y) % 2 === 0;
          for (let k = 0; k < 3; k++) {
            const o = 2 + k * 3;
            cells += vertical
              ? `<line x1="${x * 10 + o}" y1="${y * 10 + 1}" x2="${x * 10 + o}" y2="${y * 10 + 9}" stroke="${ink}" stroke-width="1.1" opacity="${(0.12 + r() * 0.1).toFixed(2)}"/>`
              : `<line x1="${x * 10 + 1}" y1="${y * 10 + o}" x2="${x * 10 + 9}" y2="${y * 10 + o}" stroke="${ink}" stroke-width="1.1" opacity="${(0.12 + r() * 0.1).toFixed(2)}"/>`;
          }
        }
      return `<pattern id="${id}" width="${s(40)}" height="${s(40)}" patternUnits="userSpaceOnUse"><g transform="scale(${scale})">${cells}</g></pattern>`;
    }
    case "wool":
    case "merino":
    case "cashmere":
    case "alpaca": {
      const w = fibre === "cashmere" || fibre === "merino" ? 8 : 12;
      const h = w * 1.1;
      let v = "";
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 3; col++) {
          const x = col * w, y = row * h;
          v += `<path d="M${x + 1} ${y + 1} L${x + w / 2} ${y + h - 1} M${x + w - 1} ${y + 1} L${x + w / 2} ${y + h - 1}" stroke="${ink}" stroke-width="${(w / 9).toFixed(2)}" opacity="0.2" fill="none" stroke-linecap="round"/>`;
        }
      if (fibre === "alpaca")
        for (let k = 0; k < 14; k++)
          v += `<circle cx="${(r() * w * 3).toFixed(1)}" cy="${(r() * h * 3).toFixed(1)}" r="${(0.6 + r()).toFixed(1)}" fill="${ink}" opacity="0.12"/>`;
      return `<pattern id="${id}" width="${s(w * 3)}" height="${s(h * 3)}" patternUnits="userSpaceOnUse"><g transform="scale(${scale})">${v}</g></pattern>`;
    }
    case "silk":
    default: {
      let lines = "";
      for (let k = 0; k < 6; k++) lines += `<line x1="0" y1="${k * 10}" x2="60" y2="${k * 10 + 4}" stroke="${ink}" stroke-width="0.4" opacity="0.06"/>`;
      return `<pattern id="${id}" width="${s(60)}" height="${s(60)}" patternUnits="userSpaceOnUse"><g transform="scale(${scale})">${lines}</g></pattern>`;
    }
  }
}

// Garment silhouettes in a 600x750 box. `body` is the fill path; `detail` are strokes.
function garment(shape) {
  const knitBody = "M226 150 Q300 192 374 150 L452 172 Q488 186 494 228 L520 542 L468 554 L440 302 L442 640 L158 640 L160 302 L132 554 L80 542 L106 228 Q112 186 148 172 Z";
  const knitRibs = "M158 606 L442 606 M80 512 L130 522 M520 512 L470 522 M226 150 Q300 210 374 150";
  const shirtBody = "M232 142 L148 172 Q118 184 112 214 L80 528 L132 538 L166 300 L168 640 Q300 654 432 640 L434 300 L468 538 L520 528 L488 214 Q482 184 452 172 L368 142 Q300 168 232 142 Z";
  const collar = "M232 142 L272 210 L300 172 L328 210 L368 142 M300 172 L300 640";
  const buttons = [220, 290, 360, 430, 500, 570].map((y) => `M306 ${y} a4 4 0 1 0 0.1 0`).join(" ");
  const trousers = "M196 112 L404 112 L432 646 L328 652 L300 262 L272 652 L168 646 Z";
  const trouserDetail = "M194 148 L406 148 M300 148 L300 262 M206 150 Q222 200 252 206 M394 150 Q378 200 348 206";
  switch (shape) {
    case "shirt":
    case "pyjama":
      return { body: shirtBody, detail: `${collar} M80 498 L134 508 M520 498 L466 508 M190 260 L250 260 L250 316 L190 316 Z ${shape === "pyjama" ? "M232 142 L272 210 L300 172 L328 210 L368 142" : ""}`, dots: buttons };
    case "campshirt":
      return { body: "M232 142 L148 172 Q118 184 112 214 L96 360 L160 372 L166 300 L168 640 Q300 654 432 640 L434 300 L440 372 L504 360 L488 214 Q482 184 452 172 L368 142 Q300 168 232 142 Z", detail: "M232 142 L262 238 L300 190 L338 238 L368 142 M300 190 L300 640 M190 270 L248 270 L248 324 L190 324 Z", dots: buttons };
    case "tee":
      return { body: "M226 150 Q300 188 374 150 L456 180 L512 282 L452 312 L428 272 L432 642 Q300 654 168 642 L172 272 L148 312 L88 282 L144 180 Z", detail: "M226 150 Q300 204 374 150 M150 298 L94 270 M450 298 L506 270 M190 250 L246 250 L246 300 L190 300", dots: "" };
    case "longtee":
      return { body: knitBody, detail: "M226 150 Q300 204 374 150", dots: "" };
    case "knit":
    case "sweatshirt":
      return { body: knitBody, detail: knitRibs, dots: "" };
    case "hoodie":
      return { body: knitBody, detail: `${knitRibs} M226 150 Q236 70 300 62 Q364 70 374 150 M300 192 L300 260 M210 450 L390 450 L410 560 L190 560 Z`, dots: "" };
    case "cardigan":
      return { body: knitBody, detail: `${knitRibs} M226 150 L300 330 L374 150 M300 330 L300 640`, dots: [370, 430, 490, 550].map((y) => `M308 ${y} a5 5 0 1 0 0.1 0`).join(" ") };
    case "trousers":
      return { body: trousers, detail: trouserDetail, dots: "" };
    case "joggers":
      return { body: "M196 112 L404 112 L420 610 L428 646 L330 652 L326 610 L300 262 L274 610 L270 652 L172 646 L180 610 Z", detail: "M194 152 L406 152 M178 612 L272 612 M328 612 L422 612 M290 152 Q286 180 276 196 M310 152 Q314 180 324 196", dots: "" };
    case "shorts":
      return { body: "M192 196 L408 196 L440 474 L322 486 L300 326 L278 486 L160 474 Z", detail: "M190 232 L410 232 M300 232 L300 326 M290 232 Q286 260 276 272 M310 232 Q314 260 324 272", dots: "" };
    case "dress":
    case "nightdress":
      return { body: "M240 116 L262 116 Q300 156 338 116 L360 116 L380 196 L392 300 Q400 320 404 330 L478 650 Q300 680 122 650 L196 330 Q200 320 208 300 L220 196 Z", detail: "M208 300 Q300 318 392 300 M262 116 L300 210 L338 116", dots: "" };
    case "slipdress":
      return { body: "M248 120 L256 120 L262 190 Q300 206 338 190 L344 120 L352 120 L372 240 L462 656 Q300 684 138 656 L228 240 Z", detail: "M262 190 Q300 230 338 190", dots: "" };
    case "shirtdress":
      return { body: "M232 142 L148 172 Q118 184 112 214 L96 360 L160 372 L172 300 L130 660 Q300 684 470 660 L428 300 L440 372 L504 360 L488 214 Q482 184 452 172 L368 142 Q300 168 232 142 Z", detail: `${collar} M168 330 Q300 350 432 330`, dots: buttons };
    case "skirt":
      return { body: "M222 196 L378 196 L452 626 Q300 652 148 626 Z", detail: "M218 234 L382 234 M262 236 L232 620 M338 236 L368 620", dots: "" };
    case "jumpsuit":
      return { body: "M236 116 L264 116 Q300 150 336 116 L364 116 L388 332 L424 654 L322 660 L300 424 L278 660 L176 654 L212 332 Z", detail: "M212 332 Q300 346 388 332 M264 116 L300 230 L336 116 M232 200 L280 200 L280 246 L232 246 Z M320 200 L368 200 L368 246 L320 246 Z", dots: "" };
    case "coat":
    case "jacket": {
      const long = shape === "coat";
      const hem = long ? 680 : 610;
      return {
        body: `M228 140 L146 170 Q116 182 110 214 L76 548 L130 558 L164 300 L162 ${hem} Q300 ${hem + 14} 438 ${hem} L436 300 L470 558 L524 548 L490 214 Q484 182 454 170 L372 140 Q300 162 228 140 Z`,
        detail: `M228 140 L276 240 L300 196 L324 240 L372 140 M300 196 L300 ${hem} M184 ${long ? 440 : 400} L262 ${long ? 440 : 400} L262 ${long ? 520 : 480} L184 ${long ? 520 : 480} Z M338 ${long ? 440 : 400} L416 ${long ? 440 : 400} L416 ${long ? 520 : 480} L338 ${long ? 520 : 480} Z`,
        dots: [260, 340, 420, 500].map((y) => `M308 ${y} a5 5 0 1 0 0.1 0`).join(" "),
      };
    }
    case "blazer":
      return {
        body: "M228 140 L146 170 Q116 182 110 214 L76 548 L130 558 L164 300 L162 600 Q300 616 438 600 L436 300 L470 558 L524 548 L490 214 Q484 182 454 170 L372 140 Q300 162 228 140 Z",
        detail: "M228 140 L250 210 L230 236 L300 420 L370 236 L350 210 L372 140 M300 420 L300 600 M190 470 L262 470 M338 470 L410 470 M350 300 L404 300",
        dots: "M308 450 a6 6 0 1 0 0.1 0 M308 510 a6 6 0 1 0 0.1 0",
      };
    case "scarf":
      return {
        body: "M200 110 L330 110 Q352 300 336 470 L360 664 L262 664 L246 470 Q238 300 200 110 Z M330 110 Q380 140 400 220 L420 560 L344 572 L346 300 Z",
        detail: "M262 664 L262 690 M276 664 L276 690 M290 664 L290 690 M304 664 L304 690 M318 664 L318 690 M332 664 L332 690 M346 664 L346 690 M352 572 L352 596 M366 570 L366 594 M380 568 L380 592 M394 566 L394 590 M408 564 L408 588",
        dots: "",
      };
    case "beanie":
      return {
        body: "M150 470 Q150 200 300 190 Q450 200 450 470 L462 470 L462 600 L138 600 L138 470 Z",
        detail: "M138 470 L462 470 M170 480 L170 590 M200 480 L200 590 M230 480 L230 590 M260 480 L260 590 M290 480 L290 590 M320 480 L320 590 M350 480 L350 590 M380 480 L380 590 M410 480 L410 590 M440 480 L440 590 M300 190 L300 470",
        dots: "",
      };
    default:
      return { body: knitBody, detail: knitRibs, dots: "" };
  }
}

const bgTones = ["#EFE9DE", "#ECE4D6", "#F1ECE3", "#E9E2D5"];

function productSvg(p, k) {
  const colour = colourById[p.colours[0]];
  const base = colour.hex;
  const ink = isDark(base) ? "#ffffff" : "#1f2a24";
  const main = p.fibres[0].fibreId;
  const g = garment(p._shape);
  const idx = parseInt(p.id.slice(2), 10);
  const defs = `
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.22"/>
      <stop offset="0.55" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.18"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.45" stop-color="#fff" stop-opacity="0.35"/>
      <stop offset="0.6" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="floor" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#000" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>`;
  const garmentGroup = (texId) => `
    <path d="${g.body}" fill="${base}"/>
    <path d="${g.body}" fill="url(#${texId})"/>
    ${main === "silk" ? `<path d="${g.body}" fill="url(#sheen)"/>` : ""}
    <path d="${g.body}" fill="url(#light)"/>
    <path d="${g.body}" fill="none" stroke="${shade(base, -0.28)}" stroke-width="2" stroke-linejoin="round"/>
    <path d="${g.detail}" fill="none" stroke="${shade(base, -0.3)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
    ${g.dots ? `<path d="${g.dots}" fill="${shade(base, isDark(base) ? 0.5 : -0.25)}" stroke="none"/>` : ""}`;

  if (k === 1) {
    const bg = bgTones[idx % bgTones.length];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750">
  <defs>${defs}${texturePattern("tex", main, ink, 1)}${texturePattern("bgtex", "linen", "#8a7a5c", 1.6)}</defs>
  <rect width="600" height="750" fill="${bg}"/>
  <rect width="600" height="750" fill="url(#bgtex)" opacity="0.3"/>
  <rect y="600" width="600" height="150" fill="#000" opacity="0.025"/>
  <ellipse cx="300" cy="${p._shape === "scarf" ? 700 : 672}" rx="220" ry="26" fill="url(#floor)"/>
  <g>${garmentGroup("tex")}</g>
</svg>`;
  }
  if (k === 2) {
    const second = colourById[p.colours[1] ?? p.colours[0]];
    const bg = shade(second.hex, isDark(second.hex) ? 0.78 : 0.55);
    const label = p.fibres.map((f) => `${f.percentage}% ${fibreById[f.fibreId].name.en.toUpperCase()}`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750">
  <defs>${defs}${texturePattern("tex", main, ink, 1)}${texturePattern("tex2", main, isDark(second.hex) ? "#fff" : "#1f2a24", 1.2)}</defs>
  <rect width="600" height="750" fill="${bg}"/>
  <g transform="translate(330 470) rotate(8)">
    <rect x="-170" y="-120" width="340" height="240" fill="${second.hex}"/>
    <rect x="-170" y="-120" width="340" height="240" fill="url(#tex2)"/>
    <rect x="-170" y="-120" width="340" height="240" fill="url(#light)"/>
    <path d="M-170 40 L170 40" stroke="${shade(second.hex, -0.25)}" stroke-width="2"/>
  </g>
  <g transform="translate(70 40) scale(0.72) rotate(-6 300 375)">${garmentGroup("tex")}</g>
  <g transform="translate(70 600) rotate(-4)">
    <rect width="190" height="${46 + label.length * 26}" fill="#f6f1e6" stroke="#cdbf9f"/>
    <circle cx="20" cy="20" r="6" fill="none" stroke="#9b8a64" stroke-width="2"/>
    ${label.map((t, j) => `<text x="38" y="${32 + j * 26}" font-family="Georgia, serif" font-size="17" fill="#1f2a24" letter-spacing="1">${t}</text>`).join("")}
  </g>
</svg>`;
  }
  // k === 3: fabric close-up
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750">
  <defs>${defs}${texturePattern("tex", main, ink, 3.2)}</defs>
  <rect width="600" height="750" fill="${base}"/>
  <rect width="600" height="750" fill="url(#tex)"/>
  ${main === "silk" ? `<rect width="600" height="750" fill="url(#sheen)"/>` : ""}
  <path d="M0 0 C200 120 380 40 600 160 L600 750 L0 750 Z" fill="#000" opacity="0.06"/>
  <path d="M-20 520 C180 470 380 560 620 480" fill="none" stroke="${shade(base, -0.35)}" stroke-width="3"/>
  <path d="M-20 540 C180 490 380 580 620 500" fill="none" stroke="${shade(base, isDark(base) ? 0.45 : -0.4)}" stroke-width="2" stroke-dasharray="10 8"/>
  ${["shirt", "campshirt", "pyjama", "cardigan", "coat", "jacket", "blazer", "shirtdress"].includes(p._shape) ? `<circle cx="300" cy="300" r="26" fill="${shade(base, isDark(base) ? 0.55 : -0.18)}"/><circle cx="292" cy="294" r="3.5" fill="${shade(base, -0.4)}"/><circle cx="308" cy="294" r="3.5" fill="${shade(base, -0.4)}"/><circle cx="292" cy="308" r="3.5" fill="${shade(base, -0.4)}"/><circle cx="308" cy="308" r="3.5" fill="${shade(base, -0.4)}"/>` : ""}
  <rect width="600" height="750" fill="url(#light)"/>
</svg>`;
}

for (const p of products) {
  if (photos[p.id]) continue; // has real photos
  for (const k of [1, 2, 3]) out(`public/assets/products/${p.id}-${k}.svg`, productSvg(p, k));
}

// Fibre swatches
const fibreColour = {
  linen: "#D8CBB2", "organic-cotton": "#EEE8DC", hemp: "#B9AE8E", ramie: "#E3DCCB", wool: "#CDBFA6",
  merino: "#B7AFA2", cashmere: "#C4A988", alpaca: "#D6C8B4", silk: "#E8D9C6", lyocell: "#D9D6CC",
  viscose: "#D1CCD0", modal: "#DAD3CB",
};
for (const f of fibres) {
  if (!f.image.endsWith(".svg")) continue; // has a real photo
  const c = fibreColour[f.id];
  out(`public/assets/fibres/${f.id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>${texturePattern("tex", f.id, "#1f2a24", 2.4)}
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.4"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0.15"/></linearGradient>
  </defs>
  <rect width="600" height="600" fill="${c}"/>
  <rect width="600" height="600" fill="url(#tex)"/>
  ${f.id === "silk" ? '<rect width="600" height="600" fill="url(#sheen)"/>' : ""}
  <path d="M0 420 C150 360 300 470 600 380 L600 600 L0 600 Z" fill="#000" opacity="0.07"/>
  <path d="M0 470 C160 410 320 520 600 430 L600 600 L0 600 Z" fill="#000" opacity="0.06"/>
  <rect width="600" height="600" fill="url(#light)"/>
</svg>`);
}

// Certification badges (stylised marks, not official logos)
const certStyle = {
  gots: ["#3E6B48", "GOTS"], "oeko-tex-100": ["#2F5D7C", "OEKO"], rws: ["#7A5B3A", "RWS"],
  "european-flax": ["#5D6E8C", "FLAX"], "fair-wear": ["#8C3F3F", "FAIR"],
};
for (const [id, [col, txt]] of Object.entries(certStyle)) {
  out(`public/assets/certs/${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <circle cx="60" cy="60" r="56" fill="#faf8f3" stroke="${col}" stroke-width="4"/>
  <circle cx="60" cy="60" r="46" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="3 4"/>
  <text x="60" y="${txt.length > 3 ? 67 : 69}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${txt.length > 3 ? 22 : 28}" fill="${col}" letter-spacing="1">${txt}</text>
</svg>`);
}

// Brand logos and hero artwork
const brandPalette = {
  "b-linnenhuis": ["#D9CBB0", "#B9A27C", "#6F7D63"],
  "b-atelier-wol": ["#C8B79A", "#7B6A55", "#3E4A42"],
  "b-hennep-co": ["#B6AE86", "#7C7A52", "#3F4734"],
  "b-seda-lisboa": ["#E6CFC0", "#C4917F", "#7C4F45"],
  "b-kasjmier-noord": ["#CFC3B5", "#9B8C7E", "#4A4F5A"],
  "b-boomwol-studio": ["#EDE6D8", "#C9B9A0", "#8A9A88"],
  "b-ramie-atelier": ["#E1D7C2", "#A99C80", "#5C5A4C"],
  "b-alpaca-andes": ["#D8C1A0", "#A0704C", "#5B3B2C"],
};
for (const b of brands) {
  const [c1, c2, c3] = brandPalette[b.id];
  const initials = b.name.replace("&", "").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2);
  out(`public/assets/brands/${b.slug}-logo.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <rect width="240" height="240" fill="${c1}"/>
  <circle cx="120" cy="104" r="58" fill="none" stroke="${c3}" stroke-width="2"/>
  <text x="120" y="122" text-anchor="middle" font-family="Georgia, serif" font-size="50" fill="${c3}" letter-spacing="2">${initials}</text>
  <text x="120" y="200" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="15" fill="${c3}" letter-spacing="4">${b.name.toUpperCase().replace("&", "&amp;")}</text>
</svg>`);
  const r = rng(b.id.length * 131 + b.name.charCodeAt(0));
  const hill = (y, amp, col, op) => {
    const p1 = y - amp * r(), p2 = y + amp * r(), p3 = y - amp * r();
    return `<path d="M0 ${y} C300 ${p1} 500 ${p2} 800 ${y} S1300 ${p3} 1600 ${y} L1600 700 L0 700 Z" fill="${col}" opacity="${op}"/>`;
  };
  out(`public/assets/brands/${b.slug}-hero.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" width="1600" height="700" preserveAspectRatio="xMidYMid slice">
  <defs>${texturePattern("tex", b.mainFibres[0], "#1f2a24", 2)}
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c1, 0.35)}"/><stop offset="1" stop-color="${c1}"/></linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.3"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1600" height="700" fill="url(#sky)"/>
  <circle cx="${1050 + Math.round(r() * 300)}" cy="230" r="110" fill="#C9A46A" opacity="0.85"/>
  ${hill(420, 90, c2, 0.55)}
  ${hill(500, 70, c2, 0.85)}
  ${hill(580, 60, c3, 0.9)}
  <rect width="1600" height="700" fill="url(#tex)" opacity="0.55"/>
</svg>`);
}

// Zand & Zon logo mark and campaign artwork
out("public/assets/logo-mark.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
  <path d="M6 76 L6 30 A26 26 0 0 1 58 30 L58 76 Z" fill="#F4F0E8" stroke="#1F2A24" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="32" cy="34" r="11" fill="#C9A46A"/>
  <path d="M6 54 C20 46 36 46 58 58 M6 66 C20 60 38 60 58 68" fill="none" stroke="#1F2A24" stroke-width="4" stroke-linecap="round"/>
</svg>`);

out("public/assets/campaign-hero.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1000" width="900" height="1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    ${texturePattern("tex", "linen", "#5b4d33", 2.2)}
    ${texturePattern("tex2", "linen", "#ffffff", 1.6)}
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9DFCC"/><stop offset="1" stop-color="#D9C9AC"/></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EBD6"/><stop offset="1" stop-color="#E7CFA6"/></linearGradient>
    <linearGradient id="fold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.18"/><stop offset="1" stop-color="#000" stop-opacity="0.12"/></linearGradient>
    <clipPath id="arch"><path d="M230 960 L230 400 A220 220 0 0 1 670 400 L670 960 Z"/></clipPath>
  </defs>
  <rect width="900" height="1000" fill="url(#wall)"/>
  <rect width="900" height="1000" fill="url(#tex)" opacity="0.6"/>
  <g clip-path="url(#arch)">
    <rect x="230" y="160" width="440" height="820" fill="url(#sky)"/>
    <circle cx="450" cy="420" r="92" fill="#C9A46A"/>
    <path d="M230 640 C330 590 470 600 670 660 L670 980 L230 980 Z" fill="#CDB68C"/>
    <path d="M230 720 C340 680 500 690 670 750 L670 980 L230 980 Z" fill="#B49A6C"/>
    <path d="M230 800 C360 770 520 780 670 830 L670 980 L230 980 Z" fill="#8F7A55"/>
  </g>
  <path d="M230 960 L230 400 A220 220 0 0 1 670 400 L670 960" fill="none" stroke="#1F2A24" stroke-width="10"/>
  <g>
    <path d="M40 0 L210 0 C200 220 180 420 220 640 C240 760 180 900 210 1000 L10 1000 C50 860 -10 700 30 520 C70 340 10 160 40 0 Z" fill="#EFE6D4"/>
    <path d="M40 0 L210 0 C200 220 180 420 220 640 C240 760 180 900 210 1000 L10 1000 C50 860 -10 700 30 520 C70 340 10 160 40 0 Z" fill="url(#tex)" opacity="0.8"/>
    <path d="M40 0 L210 0 C200 220 180 420 220 640 C240 760 180 900 210 1000 L10 1000 C50 860 -10 700 30 520 C70 340 10 160 40 0 Z" fill="url(#fold)"/>
    <path d="M120 0 C110 260 90 480 140 700 C160 820 120 920 140 1000" fill="none" stroke="#000" stroke-opacity="0.08" stroke-width="16"/>
  </g>
  <g>
    <path d="M720 0 L900 0 C870 200 920 380 880 560 C840 760 900 880 870 1000 L700 1000 C740 860 680 740 720 560 C760 380 690 200 720 0 Z" fill="#9AA58A"/>
    <path d="M720 0 L900 0 C870 200 920 380 880 560 C840 760 900 880 870 1000 L700 1000 C740 860 680 740 720 560 C760 380 690 200 720 0 Z" fill="url(#tex2)" opacity="0.5"/>
    <path d="M720 0 L900 0 C870 200 920 380 880 560 C840 760 900 880 870 1000 L700 1000 C740 860 680 740 720 560 C760 380 690 200 720 0 Z" fill="url(#fold)"/>
    <path d="M810 0 C790 220 840 400 800 600 C770 780 820 900 800 1000" fill="none" stroke="#000" stroke-opacity="0.1" stroke-width="14"/>
  </g>
</svg>`);

// Write products (without internal fields)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const clean = products.map(({ _shape, ...p }) => p);
out("data/products.json", JSON.stringify(clean, null, 2) + "\n");

console.log(`Generated ${clean.length} products (${clean.filter((p) => p.gender === "women").length} women, ${clean.filter((p) => p.gender === "men").length} men).`);
for (const cat of categories) {
  const n = clean.filter((p) => p.categoryId === cat.id).length;
  if (!n) console.warn(`Category without products: ${cat.id}`);
}
