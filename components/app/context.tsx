"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import * as store from "@/lib/store";
import { makeT, type TFn } from "@/lib/i18n";
import { buildHref, navigate as nav, parseHash, useHash, type Route } from "@/lib/router";
import type { Lang, L } from "@/lib/types";

export interface Toast {
  id: number;
  message: string;
  kind: "success" | "error" | "info";
  action?: { label: string; href: string };
}

export interface ConfirmRequest {
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
}

export interface UI {
  toast: (message: string, kind?: Toast["kind"], action?: Toast["action"]) => void;
  confirm: (req: Omit<ConfirmRequest, "resolve">) => Promise<boolean>;
  openMiniCart: () => void;
  openCookieSettings: () => void;
}

interface AppContextValue {
  lang: Lang;
  t: TFn;
  tl: (v: L | undefined) => string;
  route: Route;
  href: (path: string, query?: URLSearchParams | Record<string, string>) => string;
  navigate: (path: string, opts?: { replace?: boolean; query?: URLSearchParams | Record<string, string> }) => void;
  switchLang: (lang: Lang) => void;
  ui: UI;
  persistent: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children, ui, persistent, fallbackLang }: { children: ReactNode; ui: UI; persistent: boolean; fallbackLang: Lang }) {
  const hash = useHash();
  const route = useMemo(() => parseHash(hash, fallbackLang), [hash, fallbackLang]);
  const lang = route.lang;
  const t = useMemo(() => makeT(lang), [lang]);
  const tl = useCallback((v: L | undefined) => (v ? (v[lang] ?? v.en) : ""), [lang]);
  const href = useCallback((path: string, query?: URLSearchParams | Record<string, string>) => buildHref(lang, path, query), [lang]);
  const navigate = useCallback(
    (path: string, opts?: { replace?: boolean; query?: URLSearchParams | Record<string, string> }) => nav(buildHref(lang, path, opts?.query), opts),
    [lang],
  );
  const switchLang = useCallback(
    (next: Lang) => {
      const qs = route.query.toString();
      nav(buildHref(next, route.path, qs ? route.query : undefined), { replace: true });
    },
    [route],
  );
  const value = useMemo(
    () => ({ lang, t, tl, route, href, navigate, switchLang, ui, persistent }),
    [lang, t, tl, route, href, navigate, switchLang, ui, persistent],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp outside AppProvider");
  return ctx;
}

/** Re-render when any stored data changes (this tab or another tab). */
export function useStoreVersion(): number {
  return useSyncExternalStore(store.subscribe, store.getVersion, () => 0);
}
