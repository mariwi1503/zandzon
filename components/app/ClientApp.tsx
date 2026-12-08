"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as store from "@/lib/store";
import * as api from "@/lib/api";
import { installRouter, parseHash, useHash } from "@/lib/router";
import { makeT } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { AppProvider, useApp, type ConfirmRequest, type Toast, type UI } from "./context";
import { Header, LangSwitch } from "@/components/layout/Header";
import { SearchBox } from "@/components/layout/SearchBox";
import { Footer } from "@/components/layout/Footer";
import { ConfirmDialog, CookieBanner, MiniCart, Toasts } from "@/components/layout/Overlays";
import { Routes } from "./Routes";
import { LogoMark } from "@/components/ui/Logo";

function DemoStrip() {
  const { t, persistent } = useApp();
  return (
    <>
      <div className="bg-forest text-linen">
        <div className="relative mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-3 py-1.5 md:justify-center md:px-8 xl:px-12">
          <p className="min-w-0 truncate text-[10px] font-medium uppercase tracking-[0.14em] text-gold md:text-[11px] md:tracking-[0.18em]">
            {t("demo.strip")}
          </p>
          <LangSwitch className="md:absolute md:right-8 xl:right-12" />
        </div>
      </div>
      {!persistent && <div className="bg-terracotta px-4 py-2 text-center text-xs text-linen">{t("demo.storageOff")}</div>}
    </>
  );
}

function Shell({ miniCartOpen, setMiniCartOpen, cookieSettings, setCookieSettings }: {
  miniCartOpen: boolean;
  setMiniCartOpen: (o: boolean) => void;
  cookieSettings: boolean;
  setCookieSettings: (o: boolean) => void;
}) {
  const { lang, t, route } = useApp();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    setMiniCartOpen(false);
  }, [route.raw, setMiniCartOpen]);
  const minimal = route.path === "/pay";
  return (
    <>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-forest focus:px-4 focus:py-2 focus:text-linen">
        {t("nav.skip")}
      </a>
      <DemoStrip />
      {!minimal && <Header />}
      {!minimal && route.path !== "/checkout" && (
        <div className="border-b border-linen-300 bg-linen px-3 py-1.5 md:hidden">
          <SearchBox compact />
        </div>
      )}
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
        <Routes />
      </main>
      {!minimal && <Footer />}
      <MiniCart open={miniCartOpen} onClose={() => setMiniCartOpen(false)} />
      <CookieBanner forceOpen={cookieSettings} onCloseSettings={() => setCookieSettings(false)} />
    </>
  );
}

export default function ClientApp() {
  const [ready, setReady] = useState(false);
  const [persistent, setPersistent] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmReq, setConfirmReq] = useState<ConfirmRequest | null>(null);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [cookieSettings, setCookieSettings] = useState(false);
  const toastId = useRef(0);
  const hash = useHash();
  const [fallbackLang, setFallbackLang] = useState<Lang>("en");

  useEffect(() => {
    const { persistent } = store.initStorage();
    installRouter();
    api.ensureSeeded().then(() => {
      setPersistent(persistent);
      const prefLang = api.getPrefs().language;
      setFallbackLang(prefLang);
      // Every route starts with a language code.
      const r = parseHash(window.location.hash, prefLang);
      const raw = window.location.hash.replace(/^#/, "");
      if (!/^\/(en|nl)(\/|$|\?)/.test(raw)) {
        window.history.replaceState(null, "", `${window.location.pathname}#/${r.lang}${r.path === "/" ? "" : r.path}`);
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      }
      setReady(true);
    });
  }, []);

  const dismiss = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);

  const ui: UI = useMemo(
    () => ({
      toast: (message, kind = "success", action) => {
        const id = ++toastId.current;
        setToasts((ts) => [...ts.slice(-2), { id, message, kind, action }]);
        setTimeout(() => dismiss(id), 3000);
      },
      confirm: (req) => new Promise<boolean>((resolve) => setConfirmReq({ ...req, resolve })),
      openMiniCart: () => setMiniCartOpen(true),
      openCookieSettings: () => setCookieSettings(true),
    }),
    [dismiss],
  );

  // Demo clock: advance parcel and return statuses, notify about changes.
  const lang = parseHash(hash, fallbackLang).lang;
  useEffect(() => {
    if (!ready) return;
    const t = makeT(lang);
    const run = () => {
      const fresh = api.tick();
      const user = api.currentUser();
      if (fresh && fresh.length) {
        const mine = fresh.filter((n) => (user ? n.userId === user.id : false));
        const latest = mine.at(-1);
        if (latest) ui.toast(latest.title[lang], "info", { label: t("nav.notifications"), href: `#/${lang}${latest.href}` });
      }
    };
    run();
    const id = setInterval(run, 2000);
    return () => clearInterval(id);
  }, [ready, lang, ui]);

  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center bg-linen" aria-busy="true">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <LogoMark size={56} />
          <p className="font-serif text-lg tracking-[0.3em]">ZAND &amp; ZON</p>
        </div>
      </div>
    );
  }

  return (
    <AppProvider ui={ui} persistent={persistent} fallbackLang={fallbackLang}>
      <Shell miniCartOpen={miniCartOpen} setMiniCartOpen={setMiniCartOpen} cookieSettings={cookieSettings} setCookieSettings={setCookieSettings} />
      <Toasts toasts={toasts} dismiss={dismiss} />
      <ConfirmDialog
        req={confirmReq}
        close={(ok) => {
          confirmReq?.resolve(ok);
          setConfirmReq(null);
        }}
      />
    </AppProvider>
  );
}
