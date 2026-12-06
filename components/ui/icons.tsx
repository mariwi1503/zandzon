import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 20, children, ...rest }: P & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {children}
    </svg>
  );
}

export const SearchIcon = (p: P) => (<Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>);
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => (
  <Svg {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill={filled ? "currentColor" : "none"} /></Svg>
);
export const BagIcon = (p: P) => (<Svg {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></Svg>);
export const UserIcon = (p: P) => (<Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Svg>);
export const BellIcon = (p: P) => (<Svg {...p}><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2Z" /><path d="M10 20a2 2 0 0 0 4 0" /></Svg>);
export const MenuIcon = (p: P) => (<Svg {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>);
export const CloseIcon = (p: P) => (<Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>);
export const ChevronDown = (p: P) => (<Svg {...p}><path d="m6 9 6 6 6-6" /></Svg>);
export const ChevronRight = (p: P) => (<Svg {...p}><path d="m9 6 6 6-6 6" /></Svg>);
export const PauseIcon = (p: P) => (<Svg {...p}><path d="M9 5v14M15 5v14" /></Svg>);
export const PlayIcon = (p: P) => (<Svg {...p}><path d="M7 5v14l12-7L7 5Z" /></Svg>);
export const ArrowUpRight = (p: P) => (<Svg {...p}><path d="M7 17 17 7M8 7h9v9" /></Svg>);
export const ChevronLeft = (p: P) => (<Svg {...p}><path d="m15 6-6 6 6 6" /></Svg>);
export const PlusIcon = (p: P) => (<Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>);
export const MinusIcon = (p: P) => (<Svg {...p}><path d="M5 12h14" /></Svg>);
export const CheckIcon = (p: P) => (<Svg {...p}><path d="m5 12 5 5 9-10" /></Svg>);
export const TruckIcon = (p: P) => (<Svg {...p}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></Svg>);
export const LeafIcon = (p: P) => (<Svg {...p}><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15" /><path d="M5 19 13 11" /></Svg>);
export const ShieldIcon = (p: P) => (<Svg {...p}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></Svg>);
export const ReturnIcon = (p: P) => (<Svg {...p}><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></Svg>);
export const FilterIcon = (p: P) => (<Svg {...p}><path d="M4 6h16M7 12h10M10 18h4" /></Svg>);
export const TrashIcon = (p: P) => (<Svg {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></Svg>);
export const ArrowRight = (p: P) => (<Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>);
export const ClockIcon = (p: P) => (<Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>);
export const BasketIcon = (p: P) => (<Svg {...p}><path d="M4 9h16l-2 11H6L4 9Z" /><path d="m8 9 4-6 4 6" /></Svg>);
export const PinIcon = (p: P) => (<Svg {...p}><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></Svg>);
export const AlertIcon = (p: P) => (<Svg {...p}><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4M12 17h.01" /></Svg>);
export const DownloadIcon = (p: P) => (<Svg {...p}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg>);
export const ZoomIcon = (p: P) => (<Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M11 8v6M8 11h6" /></Svg>);
export const GlobeIcon = (p: P) => (<Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></Svg>);
export const LogoutIcon = (p: P) => (<Svg {...p}><path d="M15 4h4v16h-4" /><path d="M10 8l-4 4 4 4M6 12h10" /></Svg>);
export const SettingsIcon = (p: P) => (<Svg {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></Svg>);
