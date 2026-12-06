"use client";

import { useEffect, useRef, useState } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Gender, Lang } from "@/lib/types";
import { Logo } from "@/components/ui/Logo";
import { Flag, LANG_NAMES } from "@/components/ui/Flag";
import { Drawer } from "@/components/ui/Overlay";
import { BagIcon, BellIcon, HeartIcon, LogoutIcon, MenuIcon, PinIcon, SearchIcon, SettingsIcon, ShieldIcon, TruckIcon, UserIcon } from "@/components/ui/icons";
import { SearchBox } from "./SearchBox";
import { A } from "@/components/shop/common";

type MenuKey = "women" | "men" | "brands" | "fibres" | null;

function Badge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-forest">
      {count > 99 ? "99+" : count}
    </span>
  );
}

/**
 * Language toggle: one pill-shaped button; a click switches EN <-> NL and the
 * thumb slides to the active language. `large` is the mobile-menu variant.
 */
function LangSwitch({ className = "", large = false }: { className?: string; large?: boolean }) {
  const { lang, switchLang, t } = useApp();
  const next: Lang = lang === "en" ? "nl" : "en";
  const toggle = () => {
    api.setPrefs({ language: next });
    switchLang(next);
  };
  const seg = large ? "w-[7.5rem] py-2.5 text-sm" : "w-[3.75rem] py-1 text-xs";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`${t("nav.language")}: ${LANG_NAMES[lang]}. ${LANG_NAMES[next]}`}
      title={LANG_NAMES[next]}
      className={`group relative inline-flex shrink-0 items-center rounded-full border border-linen-300 bg-white/60 p-0.5 font-medium transition-colors hover:border-forest/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${className}`}
    >
      <span
        aria-hidden
        className={`absolute inset-y-0.5 left-0.5 rounded-full bg-forest shadow-sm transition-transform duration-300 ease-out ${large ? "w-[7.5rem]" : "w-[3.75rem]"} ${
          lang === "nl" ? "translate-x-full" : "translate-x-0"
        }`}
      />
      {(["en", "nl"] as Lang[]).map((l) => (
        <span
          key={l}
          aria-hidden
          className={`relative z-10 flex items-center justify-center gap-1.5 rounded-full tracking-wider transition-colors duration-300 ${seg} ${
            lang === l ? "text-linen" : "text-muted group-hover:text-forest"
          }`}
        >
          <Flag lang={l} size={large ? 20 : 16} />
          {large ? LANG_NAMES[l] : l.toUpperCase()}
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
          <img src="/assets/fibres/linen.svg" alt="" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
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

function Notifications() {
  useStoreVersion();
  const { t, tl, href, lang } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = api.getNotifications();
  const unread = list.filter((n) => !n.read).length;
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative grid h-10 w-10 place-items-center hover:bg-linen-200"
        aria-label={`${t("nav.notifications")}${unread ? ` (${t("notifications.unread", { count: unread })})` : ""}`}
        aria-expanded={open}
      >
        <BellIcon />
        <Badge count={unread} />
      </button>
      {open && (
        <div className="fixed inset-x-3 top-[104px] z-50 border border-linen-300 bg-linen-50 shadow-xl md:absolute md:inset-x-auto md:right-0 md:top-full md:mt-1 md:w-96">
          <div className="flex items-center justify-between border-b border-linen-300 px-4 py-3">
            <p className="font-serif text-xl">{t("notifications.title")}</p>
            {unread > 0 && (
              <button onClick={() => api.markNotificationsRead()} className="text-xs underline">
                {t("notifications.markRead")}
              </button>
            )}
          </div>
          <ul className="max-h-[60vh] overflow-auto">
            {list.length === 0 && <li className="px-4 py-6 text-sm text-muted">{t("notifications.empty")}</li>}
            {list.slice(0, 30).map((n) => (
              <li key={n.id} className="border-b border-linen-200 last:border-0">
                <a href={href(n.href)} onClick={() => setOpen(false)} className="flex gap-3 px-4 py-3 hover:bg-linen-200">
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
        </div>
      )}
    </div>
  );
}

const menuRow = "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-linen-200 focus-visible:bg-linen-200";

/**
 * Account dropdown, opened from the avatar (logged in) or the user icon (guest).
 * Replaces the account sidebar and the header wishlist button.
 */
function AccountMenu() {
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
    if (!open) return;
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
  }, [open]);

  const close = () => setOpen(false);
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
  const wishExtra = wishCount > 0 && (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-forest">{wishCount}</span>
  );

  return (
    <div ref={ref} className="relative">
      <button
        ref={btnRef}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={user ? `${t("nav.account")}: ${user.firstName} ${user.lastName}` : t("nav.account")}
        className="relative grid h-10 w-10 place-items-center hover:bg-linen-200"
      >
        {user ? (
          <span className={`grid h-8 w-8 place-items-center rounded-full bg-forest text-[11px] font-semibold tracking-wider text-linen ring-2 transition ${open ? "ring-gold" : "ring-transparent"}`}>
            {initials}
          </span>
        ) : (
          <UserIcon />
        )}
        {!user && wishCount > 0 && <Badge count={wishCount} />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-72 max-w-[calc(100vw-1.5rem)] border border-linen-300 bg-linen-50 shadow-xl animate-fade-in">
          {user ? (
            <>
              <div className="flex items-center gap-3 border-b border-linen-300 px-4 py-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-xs font-semibold tracking-wider text-linen">{initials}</span>
                <span className="min-w-0">
                  <span className="block font-serif text-xl leading-tight">{t("account.hello", { name: user.firstName })}</span>
                  <span className="block truncate text-xs text-muted">{user.email}</span>
                </span>
              </div>
              <ul className="py-1.5">
                {item("/account", t("account.overview"), <UserIcon size={18} />)}
                {item("/account/orders", t("account.orders"), <BagIcon size={18} />)}
                {item("/wishlist", t("nav.wishlist"), <HeartIcon size={18} />, wishExtra)}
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
                {item("/wishlist", t("nav.wishlist"), <HeartIcon size={18} />, wishExtra)}
                {item("/track", t("footer.track"), <TruckIcon size={18} />)}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useApp();
  return (
    <Drawer open={open} onClose={onClose} side="left" title={t("nav.menu")} closeLabel={t("nav.closeMenu")}>
      <MobileMenuBody onClose={onClose} />
    </Drawer>
  );
}

// Mobile menu: every item links straight to its page (no nested panels).
function MobileMenuBody({ onClose }: { onClose: () => void }) {
  const { t, route } = useApp();
  const row = "flex w-full items-center justify-between border-b border-linen-300 px-5 py-4 text-left text-base";
  const items: { to: string; label: string; strong?: boolean }[] = [
    { to: "/women", label: t("nav.women"), strong: true },
    { to: "/men", label: t("nav.men"), strong: true },
    { to: "/brands", label: t("nav.brands"), strong: true },
    { to: "/fibre-guide", label: t("nav.fibres"), strong: true },
    { to: "/wishlist", label: t("nav.wishlist") },
    { to: "/account", label: t("nav.account") },
  ];
  return (
    <nav>
      {items.map((it) => {
        const active = route.path === it.to || route.path.startsWith(it.to + "/");
        return (
          <A key={it.to} to={it.to} onClick={onClose} aria-current={active ? "page" : undefined} className={`${row} ${it.strong ? "font-serif text-xl" : ""} ${active ? "text-gold-700" : ""}`}>
            {it.label}
          </A>
        );
      })}
      <div className="px-5 py-5">
        <LangSwitch large />
      </div>
    </nav>
  );
}

export function Header() {
  useStoreVersion();
  const { t, ui, route } = useApp();
  const [menu, setMenu] = useState<MenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartCount = api.getCart().items.reduce((s, i) => s + i.qty, 0);
  const checkoutMode = route.path === "/checkout" || route.path === "/pay";

  // Close menus when the route changes.
  const [prevRaw, setPrevRaw] = useState(route.raw);
  if (prevRaw !== route.raw) {
    setPrevRaw(route.raw);
    setMenu(null);
    setMobileSearch(false);
  }

  const hover = (k: MenuKey) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMenu(k), k ? 120 : 200);
  };

  const navItem = (k: Exclude<MenuKey, null>, to: string) => (
    <li key={k} onMouseEnter={() => hover(k)} onMouseLeave={() => hover(null)}>
      <A
        to={to}
        className={`relative flex h-full items-center px-3 text-[13px] font-medium uppercase tracking-[0.14em] after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-gold after:transition-transform ${menu === k || route.path.startsWith(to) ? "after:scale-x-100" : "after:scale-x-0"}`}
        aria-haspopup="true"
        aria-expanded={menu === k}
        onFocus={() => setMenu(k)}
      >
        {t(`nav.${k}`)}
      </A>
    </li>
  );

  const iconBtn = "relative grid h-10 w-10 shrink-0 place-items-center hover:bg-linen-200";

  return (
    <header className="sticky top-0 z-50 border-b border-linen-300 bg-linen/95 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-3 md:h-[72px] md:px-8 xl:px-12">
        {!checkoutMode && (
          <button className={`${iconBtn} lg:hidden`} onClick={() => setMobileOpen(true)} aria-label={t("nav.menu")}>
            <MenuIcon />
          </button>
        )}
        <A to="/" className="mr-1 min-w-0 shrink md:mr-2 md:shrink-0" aria-label="Zand & Zon · Home">
          <span className="hidden md:inline"><Logo /></span>
          <span className="md:hidden"><Logo compact /></span>
        </A>
        {!checkoutMode && (
          <nav className="hidden h-full lg:block" aria-label="Main">
            <ul className="flex h-full" onMouseLeave={() => hover(null)}>
              {navItem("women", "/women")}
              {navItem("men", "/men")}
              {navItem("brands", "/brands")}
              {navItem("fibres", "/fibre-guide")}
            </ul>
          </nav>
        )}
        <div className="flex-1" />
        {!checkoutMode && (
          <div className="hidden w-full max-w-sm md:block" onMouseEnter={() => hover(null)}>
            <SearchBox />
          </div>
        )}
        <div className="flex shrink-0 items-center gap-0.5 md:ml-3">
          {!checkoutMode && (
            <button className={`${iconBtn} md:hidden`} onClick={() => setMobileSearch((s) => !s)} aria-label={t("search.label")} aria-expanded={mobileSearch}>
              <SearchIcon />
            </button>
          )}
          <div className="mr-1 hidden lg:block">
            <LangSwitch />
          </div>
          <Notifications />
          <button className={iconBtn} onClick={() => ui.openMiniCart()} aria-label={`${t("nav.bag")} (${cartCount})`}>
            <BagIcon />
            <Badge count={cartCount} />
          </button>
          <AccountMenu />
        </div>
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
      </div>
      {mobileSearch && (
        <div className="border-t border-linen-300 px-3 py-3 md:hidden">
          <SearchBox autoFocus onDone={() => setMobileSearch(false)} />
        </div>
      )}
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
