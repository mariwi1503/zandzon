import type { PaymentMethod } from "@/lib/types";

// Stylised text badges for payment methods (not official logos).
const STYLE: Record<PaymentMethod, { label: string; bg: string; fg: string }> = {
  ideal: { label: "iDEAL | Wero", bg: "#F3EAF3", fg: "#7A1F6E" },
  bancontact: { label: "Bancontact", bg: "#E8F0F8", fg: "#1E4E8C" },
  card: { label: "VISA · MC", bg: "#EDEDF4", fg: "#1D2A6B" },
  paypal: { label: "PayPal", bg: "#E9F1FA", fg: "#123F7A" },
  klarna: { label: "Klarna", bg: "#FBE6EE", fg: "#17120F" },
};

export function PaymentBadge({ method, large = false }: { method: PaymentMethod; large?: boolean }) {
  const s = STYLE[method];
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[4px] font-semibold tracking-tight ${large ? "h-10 px-4 text-base" : "h-7 px-2.5 text-[11px]"}`}
      style={{ background: s.bg, color: s.fg }}
    >
      {s.label}
    </span>
  );
}

export const PAYMENT_METHODS: PaymentMethod[] = ["ideal", "bancontact", "card", "paypal", "klarna"];
