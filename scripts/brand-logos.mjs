// Original logos for the fictional brands in data/brands.json.
// Each is a 240x240 square tile: a symbol on top, a wordmark below. They are
// served as <img>, so only system fonts are used (no web fonts load in SVG images).

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const svg = (bg, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <rect width="240" height="240" fill="${bg}"/>
  ${body}
</svg>`;

const text = (x, y, size, fill, content, { font = SANS, spacing = 0, weight = 400, style = "normal" } = {}) =>
  `<text x="${x + spacing / 2}" y="${y}" text-anchor="middle" font-family="${font}" font-size="${size}" font-weight="${weight}" font-style="${style}" letter-spacing="${spacing}" fill="${fill}">${content}</text>`;

const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((360 / n) * i, i)).join("");

const logos = {
  // Flax flower: five pale-blue petals on a thin stem.
  linnenhuis: () => {
    const ink = "#2F3B32";
    const petal = "#6B7FA6";
    return svg("#F1EADB", `
  <g transform="translate(120 82)">
    <path d="M0 18 C2 34 -2 48 0 62" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M0 44 C8 38 16 38 22 40 C16 46 8 48 0 44 Z" fill="#6F7D63"/>
    ${ring(5, (a) => `<ellipse cx="0" cy="-17" rx="10" ry="17" fill="${petal}" opacity="0.92" transform="rotate(${a})"/>`)}
    ${ring(5, (a) => `<line x1="0" y1="-4" x2="0" y2="-22" stroke="#F1EADB" stroke-width="0.9" opacity="0.7" transform="rotate(${a})"/>`)}
    <circle r="5" fill="#E2C46E"/>
  </g>
  ${text(120, 182, 34, ink, "Linnenhuis", { font: SERIF })}
  ${text(120, 206, 10, "#6F7D63", "HAARLEM · SINDS 2016", { spacing: 3 })}`);
  },

  // Two columns of knit stitches (the "V" of stockinette) forming a monogram.
  "atelier-wol": () => {
    const cream = "#EFE6D6";
    const stitch = (x, y) => `<path d="M${x - 13} ${y - 9} L${x} ${y + 7} L${x + 13} ${y - 9}" stroke="${cream}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const col = (x) => [36, 58, 80, 102].map((y) => stitch(x, y)).join("");
    return svg("#3E4A42", `
  ${col(106)}${col(134)}
  ${text(120, 158, 12, "#C8B79A", "ATELIER", { spacing: 7 })}
  ${text(120, 196, 40, cream, "Wol", { font: SERIF, style: "italic" })}
  ${text(120, 218, 9, "#C8B79A", "GENT · BREIWERK", { spacing: 3 })}`);
  },

  // Seven-leaflet hemp leaf, workwear-style stencil wordmark.
  "hennep-co": () => {
    const leaf = "#D9D2B0";
    const leaflets = [
      [0, 46], [-26, 38], [26, 38], [-52, 28], [52, 28], [-78, 18], [78, 18],
    ].map(([a, len]) => `<path d="M0 0 C${len * 0.16} ${-len * 0.35} ${len * 0.12} ${-len * 0.8} 0 ${-len} C${-len * 0.12} ${-len * 0.8} ${-len * 0.16} ${-len * 0.35} 0 0 Z" fill="${leaf}" transform="rotate(${a})"/>`).join("");
    return svg("#4A5238", `
  <g transform="translate(120 106) scale(1.35)">
    <line x1="0" y1="0" x2="0" y2="16" stroke="${leaf}" stroke-width="3" stroke-linecap="round"/>
    ${leaflets}
  </g>
  <line x1="40" y1="148" x2="200" y2="148" stroke="${leaf}" stroke-width="1" opacity="0.5"/>
  ${text(120, 180, 25, leaf, "HENNEP &amp; CO", { weight: 700, spacing: 2 })}
  ${text(120, 204, 9, "#B6AE86", "WERKKLEDING · UTRECHT", { spacing: 3 })}`);
  },

  // Azulejo tile: a quatrefoil inside a square, in Lisbon blue.
  "seda-lisboa": () => {
    const blue = "#2E4A7A";
    return svg("#F6EFE7", `
  <g transform="translate(120 78)">
    <rect x="-40" y="-40" width="80" height="80" fill="none" stroke="${blue}" stroke-width="2.5"/>
    <rect x="-34" y="-34" width="68" height="68" fill="none" stroke="${blue}" stroke-width="0.8"/>
    ${ring(4, (a) => `<circle cx="0" cy="-15" r="15" fill="none" stroke="${blue}" stroke-width="2.2" transform="rotate(${a})"/>`)}
    ${ring(4, (a) => `<path d="M-40 -40 L-26 -40 C-30 -34 -34 -30 -40 -26 Z" fill="${blue}" transform="rotate(${a})"/>`)}
    <rect x="-6" y="-6" width="12" height="12" fill="${blue}" transform="rotate(45)"/>
  </g>
  ${text(120, 172, 40, "#7C4F45", "Seda", { font: SERIF, style: "italic" })}
  ${text(120, 198, 12, blue, "LISBOA", { spacing: 9 })}`);
  },

  // Four-pointed north star inside a thin circle.
  "kasjmier-noord": () => {
    const light = "#E8DFD2";
    return svg("#3D434F", `
  <g transform="translate(120 82)">
    <circle r="44" fill="none" stroke="${light}" stroke-width="1" opacity="0.6"/>
    <path d="M0 -40 L7 -7 L40 0 L7 7 L0 40 L-7 7 L-40 0 L-7 -7 Z" fill="${light}"/>
    <path d="M0 -24 L4 -4 L24 0 L4 4 L0 24 L-4 4 L-24 0 L-4 -4 Z" fill="#9B8C7E" transform="rotate(45)"/>
    ${text(0, -50, 9, light, "N", { spacing: 0 })}
  </g>
  ${text(120, 172, 22, light, "KASJMIER", { spacing: 6, weight: 300 })}
  ${text(120, 198, 12, "#CFC3B5", "NOORD", { spacing: 10 })}`);
  },

  // A cotton boll: soft round tufts held by three sepals; friendly lowercase wordmark.
  "boomwol-studio": () => {
    const sage = "#6E8270";
    return svg("#EDE6D8", `
  <g transform="translate(120 84)">
    ${ring(3, (a) => `<path d="M0 6 C14 10 26 22 26 36 C14 32 4 22 0 6 Z" fill="${sage}" transform="rotate(${a + 60})"/>`)}
    ${ring(4, (a) => `<circle cx="0" cy="-17" r="18" fill="#FFFFFF" stroke="#D8CDB9" stroke-width="1.5" transform="rotate(${a + 45})"/>`)}
    <circle r="16" fill="#FFFFFF" stroke="#D8CDB9" stroke-width="1.5"/>
  </g>
  ${text(120, 180, 36, "#3F4A40", "boomwol", { weight: 700, spacing: -1 })}
  ${text(120, 204, 10, sage, "STUDIO · ANTWERPEN", { spacing: 4 })}`);
  },

  // Tailor's monogram: "RA" in a frame, a running stitch and a needle across it.
  "ramie-atelier": () => {
    const ink = "#3D3B32";
    return svg("#E5DCC8", `
  <g transform="translate(120 82)">
    <rect x="-46" y="-46" width="92" height="92" fill="none" stroke="${ink}" stroke-width="1.5"/>
    <rect x="-40" y="-40" width="80" height="80" fill="none" stroke="${ink}" stroke-width="1.2" stroke-dasharray="5 4"/>
    ${text(0, 16, 44, ink, "RA", { font: SERIF, spacing: 1 })}
    <line x1="-54" y1="34" x2="54" y2="-34" stroke="#A0704C" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="49" cy="-31" rx="3.2" ry="1.2" fill="#E5DCC8" transform="rotate(-32 49 -31)"/>
  </g>
  ${text(120, 178, 17, ink, "RAMIE ATELIER", { spacing: 4 })}
  ${text(120, 202, 9, "#7A705C", "TAILLEUR · LYON", { spacing: 4 })}`);
  },

  // Andes peaks with snow caps under a rising sun.
  "alpaca-andes": () => {
    const sand = "#E8D6BC";
    return svg("#5B3B2C", `
  <g transform="translate(120 98)">
    <circle cx="26" cy="-40" r="14" fill="#D9A15B"/>
    <path d="M-62 20 L-22 -34 L4 2 L26 -22 L62 20 Z" fill="${sand}"/>
    <path d="M-22 -34 L-32 -21 L-25 -24 L-19 -18 L-13 -22 Z" fill="#FFFFFF"/>
    <path d="M26 -22 L18 -13 L24 -15 L29 -10 L33 -14 Z" fill="#FFFFFF"/>
    <path d="M-62 20 L-38 4 L-20 14 L0 6 L22 16 L40 8 L62 20 Z" fill="#A0704C"/>
  </g>
  ${text(120, 168, 26, sand, "ALPACA", { spacing: 7, weight: 300 })}
  ${text(120, 194, 13, "#D8C1A0", "ANDES", { spacing: 12 })}`);
  },
};

export function brandLogo(slug) {
  const make = logos[slug];
  if (!make) throw new Error(`No logo design for brand "${slug}"`);
  return make();
}
