import type { Lang } from "@/lib/types";

/**
 * Small inline SVG flags for the language switch. SVG instead of emoji,
 * because flag emoji do not render on Windows.
 */
export function Flag({ lang, size = 18, className = "" }: { lang: Lang; size?: number; className?: string }) {
  const h = Math.round((size * 2) / 3);
  const common = {
    width: size,
    height: h,
    "aria-hidden": true as const,
    className: `inline-block shrink-0 rounded-[2px] ring-1 ring-forest/15 ${className}`,
  };
  if (lang === "nl") {
    return (
      <svg viewBox="0 0 9 6" {...common}>
        <rect width="9" height="2" fill="#AE1C28" />
        <rect y="2" width="9" height="2" fill="#FFFFFF" />
        <rect y="4" width="9" height="2" fill="#21468B" />
      </svg>
    );
  }
  // English: United Kingdom
  return (
    <svg viewBox="0 0 60 40" preserveAspectRatio="none" {...common}>
      <clipPath id="zz-flag-uk">
        <rect width="60" height="40" />
      </clipPath>
      <g clipPath="url(#zz-flag-uk)">
        <rect width="60" height="40" fill="#012169" />
        <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="8" />
        <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="3" />
        <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="12" />
        <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="7" />
      </g>
    </svg>
  );
}

export const LANG_NAMES: Record<Lang, string> = { en: "English", nl: "Nederlands" };
