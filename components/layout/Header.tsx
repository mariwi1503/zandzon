"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Gender, Lang } from "@/lib/types";
import { Logo } from "@/components/ui/Logo";
import { Flag, LANG_NAMES } from "@/components/ui/Flag";
import { Drawer } from "@/components/ui/Overlay";
import { BagIcon, BellIcon, ChevronRight, HeartIcon, LogoutIcon, MenuIcon, PinIcon, SearchIcon, SettingsIcon, ShieldIcon, TruckIcon, UserIcon } from "@/components/ui/icons";
import { SearchBox } from "./SearchBox";
import { A } from "@/components/shop/common";

type MenuKey = "women" | "men" | "brands" | "fibres" | null;
type NavTab = Exclude<MenuKey, null>;

const MOBILE_MQ = "(max-width: 767px)";
function subscribeMobile(cb: () => void) {
  const m = window.matchMedia(MOBILE_MQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
function useIsMobile() {
  return useSyncExternalStore(subscribeMobile, () => window.matchMedia(MOBILE_MQ).matches, () => false);
}

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}
function useScrolled(threshold = 48) {
  return useSyncExternalStore(subscribeScroll, () => window.scrollY > threshold, () => false);
}

function Badge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span className="pointer-events-none absolute right-0.5 top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold leading-none text-forest ring-2 ring-linen">
      {count > 99 ? "99+" : count}
    </span>
  );
}

/**
 * Language toggle: one sharp editorial switch sitting in the top utility bar;
 * a click switches EN <-> NL.
 */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, switchLang, t } = useApp();
  const next: Lang = lang === "en" ? "nl" : "en";
  const toggle = () => {
    api.setPrefs({ language: next });
    switchLang(next);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`${t("nav.language")}: ${LANG_NAMES[lang]}. ${LANG_NAMES[next]}`}
      title={LANG_NAMES[next]}
      className={`group relative inline-flex shrink-0 items-center border border-linen/20 bg-forest-700/60 p-0.5 text-[11px] font-medium tracking-[0.14em] transition-colors hover:border-linen/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${className}`}
    >
      {(["en", "nl"] as Lang[]).map((l) => (
        <span
          key={l}
          aria-hidden
          className={`flex items-center gap-1.5 px-2 py-0.5 transition-colors duration-200 ${
            lang === l ? "bg-linen text-forest" : "text-linen/70 group-hover:text-linen"
          }`}
        >
          <Flag lang={l} size={12} />
          {l.toUpperCase()}
        </span>
      ))}
    </button>
  );
}

function MegaMenu({ menu, onClose, onEnter, onLeave }: { menu: MenuKey; onClose: () => void; onEnter: () => void; onLeave: () => void }) {
  const { t, tl } = useApp();
  const catalog = api.getCatalog();
  if (!menu) return null;
  const col = "space-y-2.5 text-sm";
  const link = "hover:text-gold-700 hover:underline underline-offset-4";
  let content: React.ReactNode = null;
  if (menu === "women" || menu === "men") {
    const g = menu as Gender;
    const cats = catalog.categories.filter((c) => c.genders.includes(g) && catalog.products.some((p) => p.gender === g && p.categoryId === c.id));
    content = (
      <div className="grid grid-cols-4 gap-10">
        <div>
          <p className="eyebrow mb-4">{t("nav.categories")}</p>
          <ul className={col}>
            <li><A to={`/${g}`} className={`${link} font-medium`} onClick={onClose}>{g === "women" ? t("nav.allWomen") : t("nav.allMen")}</A></li>
            <li><A to={`/${g}`} query={{ sort: "newest" }} className={link} onClick={onClose}>{t("nav.newIn")}</A></li>
            {cats.map((c) => (
              <li key={c.id}><A to={`/${g}/${c.id}`} className={link} onClick={onClose}>{tl(c.name)}</A></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">{t("nav.shopByFibre")}</p>
          <ul className={col}>
            {catalog.fibres.filter((f) => f.rule === "allowed").map((f) => (
              <li key={f.id}><A to={`/${g}`} query={{ fibre: f.id }} className={link} onClick={onClose}>{tl(f.name)}</A></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">{t("nav.brands")}</p>
          <ul className={col}>
            {catalog.brands.filter((b) => catalog.products.some((p) => p.gender === g && p.brandId === b.id)).map((b) => (
              <li key={b.id}><A to={`/${g}`} query={{ brand: b.id }} className={link} onClick={onClose}>{b.name}</A></li>
            ))}
          </ul>
        </div>
        <A to={`/fibre/linen`} onClick={onClose} className="group relative block self-start overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/fibres/linen.jpg" alt="" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/80 to-transparent p-4 font-serif text-2xl text-linen">{t("home.heroCtaLinen")}</span>
        </A>
      </div>
    );
  } else if (menu === "brands") {
    content = (
      <div className="grid grid-cols-4 gap-6">
        {catalog.brands.map((b) => (
          <A key={b.id} to={`/b/${b.slug}`} onClick={onClose} className="group flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.logo} alt="" className="h-14 w-14 shrink-0" />
            <span>
              <span className="block font-medium group-hover:underline">{b.name}</span>
              <span className="block text-xs text-muted">{tl(b.tagline)}</span>
            </span>
          </A>
        ))}
        <A to="/brands" onClick={onClose} className="col-span-4 text-sm font-medium underline underline-offset-4">{t("nav.allBrands")}</A>
      </div>
    );
  } else if (menu === "fibres") {
    const group = (type: string, title: string) => (
      <div>
        <p className="eyebrow mb-4">{title}</p>
        <ul className={col}>
          {catalog.fibres.filter((f) => f.type === type).map((f) => (
            <li key={f.id}><A to={`/fibre/${f.id}`} className={link} onClick={onClose}>{tl(f.name)}</A></li>
          ))}
        </ul>
      </div>
    );
    content = (
      <div className="grid grid-cols-4 gap-10">
        {group("plant", t("nav.plantFibres"))}
        {group("animal", t("nav.animalFibres"))}
        {group("regenerated", t("nav.reviewedFibres"))}
        <div className="bg-linen-200 p-6">
          <p className="font-serif text-2xl">{t("nav.fibreGuide")}</p>
          <p className="mt-2 text-sm text-muted">{t("fibre.guideIntro").split(".")[0]}.</p>
          <A to="/fibre-guide" onClick={onClose} className="mt-4 inline-block text-sm font-medium underline underline-offset-4">{t("nav.fibreGuide")} →</A>
        </div>
      </div>
    );
  }
  return (
    <div className="absolute inset-x-0 top-full z-40 hidden border-t border-linen-300 bg-linen-50 shadow-xl lg:block" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <div className="mx-auto max-w-[1440px] px-12 py-10">{content}</div>
    </div>
  );
}

function Notifications({
  open,
  onOpenChange,
  isMobile,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isMobile: boolean;
}) {
  useStoreVersion();
  const { t, tl, href, lang } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const list = api.getNotifications();
  const unread = list.filter((n) => !n.read).length;

  useEffect(() => {
    if (isMobile || !open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onOpenChange(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [isMobile, open, onOpenChange]);

  const listBody = (
    <>
      <ul className={isMobile ? "divide-y divide-linen-200" : "max-h-[60vh] overflow-auto"}>
        {list.length === 0 && <li className="px-5 py-8 text-sm text-muted">{t("notifications.empty")}</li>}
        {list.slice(0, 30).map((n) => (
          <li key={n.id} className="border-b border-linen-200 last:border-0">
            <a href={href(n.href)} onClick={() => onOpenChange(false)} className="flex gap-3 px-5 py-3.5 hover:bg-linen-200">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-gold"}`} />
              <span className="text-sm">
                <span className="block">{tl(n.title)}</span>
                <span className="block text-xs text-muted">{tl(n.body)} · {formatDateTime(n.at)}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <span className="sr-only" aria-live="polite">{lang}</span>
    </>
  );

  const closeNotif = useCallback(() => onOpenChange(false), [onOpenChange]);

  if (isMobile) {
    return (
      <Drawer
        open={open}
        onClose={closeNotif}
        side="bottom"
        title={t("notifications.title")}
        closeLabel={t("common.close")}
        footer={
          unread > 0 ? (
            <button onClick={() => api.markNotificationsRead()} className="btn btn-outline w-full">
              {t("notifications.markRead")}
            </button>
          ) : undefined
        }
      >
        {listBody}
      </Drawer>
    );
  }

  return (
    <div ref={ref} className="relative flex items-center">
      <button
        onClick={() => onOpenChange(!open)}
        className="relative grid h-10 w-10 shrink-0 place-items-center transition-colors hover:bg-linen-200"
        aria-label={`${t("nav.notifications")}${unread ? ` (${t("notifications.unread", { count: unread })})` : ""}`}
        aria-expanded={open}
      >
        <BellIcon />
        <Badge count={unread} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-96 border border-linen-300 bg-linen-50 shadow-xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-linen-300 px-4 py-3">
            <p className="font-serif text-xl">{t("notifications.title")}</p>
            {unread > 0 && (
              <button onClick={() => api.markNotificationsRead()} className="text-xs underline">
                {t("notifications.markRead")}
              </button>
            )}
          </div>
          {listBody}
        </div>
      )}
    </div>
  );
}

const menuRow = "flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-linen-200 focus-visible:bg-linen-200 md:py-2.5";

/**
 * Account menu: desktop dropdown or mobile bottom sheet.
 * On mobile, also surfaces unread notifications so the top bar stays uncluttered.
 */
function AccountMenu({
  isMobile,
  unreadNotifs,
  onOpenNotifications,
}: {
  isMobile: boolean;
  unreadNotifs: number;
  onOpenNotifications: () => void;
}) {
  useStoreVersion();
  const { t, ui, navigate, route } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const user = api.currentUser();
  const wishCount = api.getWishlist().length;

  const [prevRaw, setPrevRaw] = useState(route.raw);
  if (prevRaw !== route.raw) {
    setPrevRaw(route.raw);
    setOpen(false);
  }

  useEffect(() => {
    if (isMobile || !open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isMobile, open]);

  const close = useCallback(() => setOpen(false), []);
  // Last word of the surname, so "de Vries" gives "V" (Dutch tussenvoegsel skipped).
  const initials = user ? `${user.firstName[0] ?? ""}${user.lastName.trim().split(/\s+/).pop()?.[0] ?? ""}`.toUpperCase() : "";
  const isActive = (to: string) => (to === "/account" ? route.path === "/account" : route.path.startsWith(to));
  const item = (to: string, label: string, icon: React.ReactNode, extra?: React.ReactNode) => (
    <li>
      <A to={to} onClick={close} aria-current={isActive(to) ? "page" : undefined} className={`${menuRow} ${isActive(to) ? "font-medium text-forest" : ""}`}>
        <span className={isActive(to) ? "text-gold-700" : "text-muted"}>{icon}</span>
        <span className="flex-1">{label}</span>
        {extra}
      </A>
    </li>
  );
  const badgePill = (count: number) =>
    count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-forest">{count}</span>;

  const notifRow = isMobile && (
    <li>
      <button
        type="button"
        onClick={() => {
          close();
          onOpenNotifications();
        }}
        className={menuRow}
      >
        <span className="text-muted"><BellIcon size={18} /></span>
        <span className="flex-1">{t("nav.notifications")}</span>
        {badgePill(unreadNotifs)}
      </button>
    </li>
  );

  const accountBody = user ? (
    <>
      <div className="flex items-center gap-3 border-b border-linen-300 px-4 py-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-xs font-semibold tracking-wider text-linen">{initials}</span>
        <span className="min-w-0">
          <span className="block font-serif text-xl leading-tight">{t("account.hello", { name: user.firstName })}</span>
          <span className="block truncate text-xs text-muted">{user.email}</span>
        </span>
      </div>
      <ul className="py-1.5">
        {notifRow}
        {item("/account", t("account.overview"), <UserIcon size={18} />)}
        {item("/account/orders", t("account.orders"), <BagIcon size={18} />)}
        {item("/wishlist", t("nav.wishlist"), <HeartIcon size={18} />, badgePill(wishCount))}
        {item("/account/addresses", t("account.addresses"), <PinIcon size={18} />)}
        {item("/account/profile", t("account.profile"), <SettingsIcon size={18} />)}
        {item("/account/privacy", t("account.privacy"), <ShieldIcon size={18} />)}
      </ul>
      <div className="border-t border-linen-300 py-1.5">
        <button
          className={`${menuRow} text-muted hover:text-forest`}
          onClick={() => {
            close();
            api.logout();
            ui.toast(t("auth.loggedOut"), "success");
            navigate("/");
          }}
        >
          <LogoutIcon size={18} />
          {t("account.logout")}
        </button>
      </div>
    </>
  ) : (
    <>
      <div className="space-y-2 border-b border-linen-300 p-4">
        <p className="text-xs leading-relaxed text-muted">{t("auth.benefits")}</p>
        <A to="/login" query={route.path.startsWith("/account") ? { next: route.path } : undefined} onClick={close} className="btn btn-primary w-full">{t("nav.login")}</A>
        <A to="/register" onClick={close} className="btn btn-outline w-full">{t("auth.register")}</A>
      </div>
      <ul className="py-1.5">
        {notifRow}
        {item("/wishlist", t("nav.wishlist"), <HeartIcon size={18} />, badgePill(wishCount))}
        {item("/track", t("footer.track"), <TruckIcon size={18} />)}
      </ul>
    </>
  );

  return (
    <div ref={ref} className="flex items-center md:relative">
      <button
        ref={btnRef}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={
          user
            ? `${t("nav.account")}: ${user.firstName} ${user.lastName}${isMobile && unreadNotifs ? ` (${t("notifications.unread", { count: unreadNotifs })})` : ""}`
            : t("nav.account")
        }
        className="relative grid h-10 w-9 shrink-0 place-items-center transition-colors hover:bg-linen-200 sm:w-10"
      >
        {user ? (
          <span className={`grid h-7 w-7 place-items-center rounded-full bg-forest text-[11px] font-semibold tracking-wider text-linen ring-2 transition md:h-8 md:w-8 ${open ? "ring-gold" : "ring-transparent"}`}>
            {initials}
          </span>
        ) : (
          <UserIcon />
        )}
        {isMobile && unreadNotifs > 0 && (
          <span aria-hidden className="pointer-events-none absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-linen" />
        )}
      </button>
      {open &&
        (isMobile ? (
          <Drawer
            open={open}
            onClose={close}
            side="bottom"
            title={user ? t("account.hello", { name: user.firstName }) : t("nav.account")}
            closeLabel={t("common.close")}
          >
            {accountBody}
          </Drawer>
        ) : (
          <div className="absolute right-0 top-full z-50 mt-1 w-72 border border-linen-300 bg-linen-50 shadow-xl animate-fade-in">
            {accountBody}
          </div>
        ))}
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useApp();
  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="left"
      title={t("nav.menu")}
      closeLabel={t("nav.closeMenu")}
      footer={
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm font-medium">
          <A to="/new" onClick={onClose} className="hover:text-gold-700">{t("nav.newIn")}</A>
          <A to="/wishlist" onClick={onClose} className="hover:text-gold-700">{t("nav.wishlist")}</A>
          <A to="/track" onClick={onClose} className="hover:text-gold-700">{t("footer.track")}</A>
          <A to="/shipping-returns" onClick={onClose} className="hover:text-gold-700">{t("footer.shipping")}</A>
        </div>
      }
    >
      <MobileMenuBody onClose={onClose} />
    </Drawer>
  );
}

/**
 * Tabbed smartphone navigation drawer matching desktop MegaMenu depth
 * (Women / Men / Brands / Fibres).
 */
function MobileMenuBody({ onClose }: { onClose: () => void }) {
  const { t, tl, route } = useApp();
  const catalog = api.getCatalog();
  const initialTab: NavTab = route.path.startsWith("/men")
    ? "men"
    : route.path.startsWith("/brands") || route.path.startsWith("/b/")
      ? "brands"
      : route.path.startsWith("/fibre")
        ? "fibres"
        : "women";
  const [tab, setTab] = useState<NavTab>(initialTab);
  const tabs: NavTab[] = ["women", "men", "brands", "fibres"];
  const allowedFibres = catalog.fibres.filter((f) => f.rule === "allowed");

  return (
    <div>
      <div role="tablist" aria-label={t("nav.menu")} className="sticky top-0 z-10 grid grid-cols-4 border-b border-linen-300 bg-linen-50">
        {tabs.map((k) => {
          const active = tab === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(k)}
              className={`border-b-2 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                active ? "border-forest text-forest" : "border-transparent text-muted hover:text-forest"
              }`}
            >
              {t(`nav.${k}`)}
            </button>
          );
        })}
      </div>

      <div className="space-y-6 px-5 py-5" role="tabpanel">
        {(tab === "women" || tab === "men") && (() => {
          const g = tab as Gender;
          const cats = catalog.categories.filter((c) => c.genders.includes(g) && catalog.products.some((p) => p.gender === g && p.categoryId === c.id));
          const brands = catalog.brands.filter((b) => catalog.products.some((p) => p.gender === g && p.brandId === b.id));
          return (
            <>
              <div className="space-y-2">
                <A to={`/${g}`} onClick={onClose} className="flex items-center justify-between border border-linen-300 bg-linen-50 px-4 py-3 font-serif text-xl">
                  <span>{g === "women" ? t("nav.allWomen") : t("nav.allMen")}</span>
                  <ChevronRight size={18} />
                </A>
                <A to={`/${g}`} query={{ sort: "newest" }} onClick={onClose} className="flex items-center justify-between border border-linen-300 bg-linen-50 px-4 py-3 text-sm font-medium">
                  <span>{t("nav.newIn")}</span>
                  <ChevronRight size={16} className="text-muted" />
                </A>
              </div>
              <div>
                <p className="eyebrow mb-3">{t("nav.categories")}</p>
                <ul className="grid grid-cols-2 gap-2">
                  {cats.map((c) => (
                    <li key={c.id}>
                      <A to={`/${g}/${c.id}`} onClick={onClose} className="block border border-linen-200 bg-linen-50 px-3 py-2.5 text-sm hover:border-forest">
                        {tl(c.name)}
                      </A>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow mb-3">{t("nav.shopByFibre")}</p>
                <ul className="flex flex-wrap gap-2">
                  {allowedFibres.map((f) => (
                    <li key={f.id}>
                      <A to={`/${g}`} query={{ fibre: f.id }} onClick={onClose} className="inline-block border border-linen-300 bg-linen-50 px-3 py-1.5 text-xs font-medium hover:border-forest">
                        {tl(f.name)}
                      </A>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow mb-3">{t("nav.brands")}</p>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {brands.map((b) => (
                    <li key={b.id}>
                      <A to={`/${g}`} query={{ brand: b.id }} onClick={onClose} className="block py-1 hover:text-gold-700">
                        {b.name}
                      </A>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          );
        })()}

        {tab === "brands" && (
          <div className="space-y-3">
            {catalog.brands.map((b) => (
              <A key={b.id} to={`/b/${b.slug}`} onClick={onClose} className="flex items-center gap-3.5 border border-linen-200 bg-linen-50 p-3 hover:border-forest">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.logo} alt="" className="h-11 w-11 shrink-0" />
                <span className="min-w-0">
                  <span className="block font-medium">{b.name}</span>
                  <span className="block truncate text-xs text-muted">{tl(b.tagline)}</span>
                </span>
              </A>
            ))}
            <A to="/brands" onClick={onClose} className="btn btn-outline w-full">{t("nav.allBrands")}</A>
          </div>
        )}

        {tab === "fibres" && (
          <>
            {(["plant", "animal", "regenerated"] as const).map((type) => (
              <div key={type}>
                <p className="eyebrow mb-3">
                  {type === "plant" ? t("nav.plantFibres") : type === "animal" ? t("nav.animalFibres") : t("nav.reviewedFibres")}
                </p>
                <ul className="grid grid-cols-2 gap-2">
                  {catalog.fibres.filter((f) => f.type === type).map((f) => (
                    <li key={f.id}>
                      <A to={`/fibre/${f.id}`} onClick={onClose} className="block border border-linen-200 bg-linen-50 px-3 py-2.5 text-sm hover:border-forest">
                        {tl(f.name)}
                      </A>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="bg-linen-200 p-4">
              <p className="font-serif text-xl">{t("nav.fibreGuide")}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{t("fibre.guideIntro").split(".")[0]}.</p>
              <A to="/fibre-guide" onClick={onClose} className="mt-3 inline-block text-sm font-medium underline underline-offset-4">{t("nav.fibreGuide")} →</A>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Header() {
  useStoreVersion();
  const { t, ui, route } = useApp();
  const [menu, setMenu] = useState<MenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMobile = useIsMobile();
  const scrolled = useScrolled(76);
  const closeMobileMenu = useCallback(() => setMobileOpen(false), []);
  const openNotifications = useCallback(() => setNotifOpen(true), []);
  const cartCount = api.getCart().items.reduce((s, i) => s + i.qty, 0);
  const wishCount = api.getWishlist().length;
  const unreadNotifs = api.getNotifications().filter((n) => !n.read).length;
  const checkoutMode = route.path === "/checkout" || route.path === "/pay";
  const onWishlist = route.path === "/wishlist";
  const showScrolledSearchToggle = isMobile && scrolled && !checkoutMode;

  // Close menus when the route changes.
  const [prevRaw, setPrevRaw] = useState(route.raw);
  if (prevRaw !== route.raw) {
    setPrevRaw(route.raw);
    if (menu !== null) setMenu(null);
    if (mobileOpen) setMobileOpen(false);
    if (notifOpen) setNotifOpen(false);
    if (mobileSearchOpen) setMobileSearchOpen(false);
  }

  const hover = (k: MenuKey) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMenu(k), k ? 120 : 200);
  };

  const navItem = (k: Exclude<MenuKey, null>, to: string) => (
    <li key={k} className="flex h-full items-center" onMouseEnter={() => hover(k)} onMouseLeave={() => hover(null)}>
      <A
        to={to}
        className={`relative flex h-full items-center px-3 text-[12.5px] font-medium uppercase leading-none tracking-[0.14em] after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-gold after:transition-transform xl:px-3.5 xl:after:inset-x-3.5 ${menu === k || route.path.startsWith(to) ? "after:scale-x-100" : "after:scale-x-0"}`}
        aria-haspopup="true"
        aria-expanded={menu === k}
        onFocus={() => setMenu(k)}
      >
        {t(`nav.${k}`)}
      </A>
    </li>
  );

  const iconBtn = "relative grid h-10 w-9 shrink-0 place-items-center transition-colors hover:bg-linen-200 sm:w-10";

  return (
    <header className="sticky top-0 z-50 border-b border-linen-300 bg-linen/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-1.5 px-3 md:h-[72px] md:gap-2 md:px-8 xl:px-12">
        {!checkoutMode && (
          <button className={`${iconBtn} lg:hidden`} onClick={() => setMobileOpen(true)} aria-label={t("nav.menu")}>
            <MenuIcon />
          </button>
        )}
        <A to="/" className="mr-1 inline-flex min-w-0 shrink items-center md:mr-4 md:shrink-0 xl:mr-6" aria-label="Zand & Zon · Home">
          <span className="hidden md:inline-flex md:items-center"><Logo /></span>
          <span className="inline-flex items-center md:hidden"><Logo compact /></span>
        </A>
        {!checkoutMode && (
          <nav className="hidden h-full items-center lg:flex" aria-label="Main">
            <ul className="flex h-full items-center" onMouseLeave={() => hover(null)}>
              {navItem("women", "/women")}
              {navItem("men", "/men")}
              {navItem("brands", "/brands")}
              {navItem("fibres", "/fibre-guide")}
            </ul>
          </nav>
        )}
        <div className="flex-1" />
        {!checkoutMode && (
          <div className="hidden w-full max-w-xs items-center md:flex xl:max-w-sm" onMouseEnter={() => hover(null)}>
            <SearchBox />
          </div>
        )}
        {checkoutMode ? (
          <div className="flex shrink-0 items-center gap-4">
            <span className="hidden items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-muted sm:inline-flex">
              <ShieldIcon size={15} />
              {t("checkout.secure")}
            </span>
            <A to="/cart" className="text-xs font-medium underline underline-offset-4 hover:text-gold-700">
              {t("cart.viewBag")}
            </A>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-0.5 md:ml-2 md:gap-1">
            {showScrolledSearchToggle && (
              <button
                className={iconBtn}
                onClick={() => setMobileSearchOpen((s) => !s)}
                aria-label={t("search.label")}
                aria-expanded={mobileSearchOpen}
              >
                <SearchIcon />
              </button>
            )}
            <Notifications open={notifOpen} onOpenChange={setNotifOpen} isMobile={isMobile} />
            <A
              to="/wishlist"
              className={`${iconBtn} ${onWishlist ? "text-gold-700" : ""}`}
              aria-label={wishCount ? `${t("nav.wishlist")} (${wishCount})` : t("nav.wishlist")}
              aria-current={onWishlist ? "page" : undefined}
            >
              <HeartIcon filled={onWishlist} />
              <Badge count={wishCount} />
            </A>
            <button className={iconBtn} onClick={() => ui.openMiniCart()} aria-label={`${t("nav.bag")} (${cartCount})`}>
              <BagIcon />
              <Badge count={cartCount} />
            </button>
            <AccountMenu
              isMobile={isMobile}
              unreadNotifs={unreadNotifs}
              onOpenNotifications={openNotifications}
            />
          </div>
        )}
      </div>
      {showScrolledSearchToggle && mobileSearchOpen && (
        <div className="absolute inset-x-0 top-full z-40 border-b border-t border-linen-300 bg-linen px-3 py-2 shadow-lg animate-fade-in md:hidden">
          <SearchBox autoFocus compact onDone={() => setMobileSearchOpen(false)} />
        </div>
      )}
      <MegaMenu
        menu={menu}
        onClose={() => {
          if (timer.current) clearTimeout(timer.current);
          setMenu(null);
        }}
        // Pointer moved from the nav item into the panel: cancel the pending close.
        onEnter={() => {
          if (timer.current) clearTimeout(timer.current);
        }}
        // Leaving the panel closes with the same short delay, so moving back to the nav works.
        onLeave={() => hover(null)}
      />
      <MobileMenu open={mobileOpen} onClose={closeMobileMenu} />
    </header>
  );
}
