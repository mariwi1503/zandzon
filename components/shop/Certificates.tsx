"use client";

import { useState } from "react";
import { useApp } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { BrandCertificate } from "@/lib/types";
import { Modal } from "@/components/ui/Overlay";
import { useNow } from "./common";

export function CertificateList({ certs, compact = false }: { certs: BrandCertificate[]; compact?: boolean }) {
  const { t, tl } = useApp();
  const catalog = api.getCatalog();
  const [open, setOpen] = useState<BrandCertificate | null>(null);
  const now = useNow();
  const def = open ? catalog.certifications.find((c) => c.id === open.certId) : null;
  return (
    <>
      <ul className={compact ? "flex flex-wrap gap-3" : "grid gap-3 sm:grid-cols-2"}>
        {certs.map((c) => {
          const d = catalog.certifications.find((x) => x.id === c.certId);
          if (!d) return null;
          const expired = new Date(c.validUntil).getTime() < now;
          return (
            <li key={c.certId}>
              <button onClick={() => setOpen(c)} className="flex w-full items-center gap-3 border border-linen-300 bg-linen-50 p-3 text-left hover:border-forest">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.logo} alt={`${d.name} logo`} className="h-12 w-12 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{d.name}</span>
                  {!compact && <span className="block text-xs text-muted">{t("pdp.certNumber", { number: c.number })}</span>}
                  <span className={`block text-xs ${expired ? "text-terracotta" : "text-gold-700"}`}>{t("pdp.validUntil", { date: formatDate(c.validUntil) })}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Modal open={!!open} onClose={() => setOpen(null)} title={def?.name ?? ""} size="sm">
        {def && open && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={def.logo} alt={`${def.name} logo`} className="h-20 w-20" />
              <div>
                <p className="text-sm text-muted">{def.issuer}</p>
                <p className="mt-1 text-sm">{t("pdp.certNumber", { number: open.number })}</p>
                <p className="text-sm text-gold-700">{t("pdp.validUntil", { date: formatDate(open.validUntil) })}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed">{tl(def.description)}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
