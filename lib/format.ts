import type { L, Lang } from "./types";

// Numbers and dates always follow Dutch formatting (market is NL/BE), also in English UI.
const money = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 8900 -> "€ 89,00" */
export function formatMoney(cents: number): string {
  const sign = cents < 0 ? "- " : "";
  return `${sign}€ ${money.format(Math.abs(cents) / 100)}`;
}

const MONTHS = ["jan.", "feb.", "mrt.", "apr.", "mei", "jun.", "jul.", "aug.", "sep.", "okt.", "nov.", "dec."];

/** "6 dec. 2026" */
export function formatDate(iso: string | number | Date): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "6 dec. 2026, 14:05" */
export function formatDateTime(iso: string | number | Date): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${formatDate(d)}, ${hh}:${mm}`;
}

export function tl(value: L | undefined, lang: Lang): string {
  if (!value) return "";
  return value[lang] ?? value.en;
}
