"use client";

import { useApp } from "@/components/app/context";
import type { PhotoCredit as Credit } from "@/lib/types";

const utm = (url: string) => `${url}?utm_source=zand_en_zon&utm_medium=referral`;

/** "Photo by X on Unsplash" overlay, pinned to the bottom-right of a relative parent. */
export function PhotoCredit({ credit, className = "bottom-2 right-2" }: { credit: Credit; className?: string }) {
  const { t } = useApp();
  return (
    <p className={`absolute z-10 bg-linen-50/85 px-2 py-0.5 text-[11px] text-muted ${className}`}>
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
