export function LogoMark({ size = 32, tone = "forest" }: { size?: number; tone?: "forest" | "linen" }) {
  const stroke = tone === "forest" ? "#1F2A24" : "#F4F0E8";
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 64 80" aria-hidden="true">
      <path d="M6 76 L6 30 A26 26 0 0 1 58 30 L58 76 Z" fill="none" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="32" cy="34" r="11" fill="#C9A46A" />
      <path d="M6 54 C20 46 36 46 58 58 M6 66 C20 60 38 60 58 68" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ tone = "forest", compact = false }: { tone?: "forest" | "linen"; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center ${compact ? "gap-2" : "gap-3"}`}>
      <LogoMark size={compact ? 26 : 34} tone={tone} />
      <span
        className={`whitespace-nowrap font-serif leading-none ${compact ? "text-[17px] tracking-[0.18em]" : "text-[22px] tracking-[0.24em] xl:text-2xl"} ${tone === "forest" ? "text-forest" : "text-linen"}`}
        style={{ fontWeight: 700 }}
      >
        ZAND &amp; ZON
      </span>
    </span>
  );
}
