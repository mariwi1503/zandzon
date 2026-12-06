// Minimal hash router: #/en/women/shirts?fibre=linen
// Works on any static host without server configuration.
"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "./types";

export interface Route {
  lang: Lang;
  path: string; // without language prefix, e.g. "/women/shirts"
  segments: string[];
  query: URLSearchParams;
  raw: string;
}

export function parseHash(hash: string, fallbackLang: Lang = "en"): Route {
  const raw = hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = raw.split("?");
  const parts = pathPart.split("/").filter(Boolean).map(decodeURIComponent);
  let lang: Lang = fallbackLang;
  if (parts[0] === "en" || parts[0] === "nl") lang = parts.shift() as Lang;
  return { lang, path: "/" + parts.join("/"), segments: parts, query: new URLSearchParams(queryPart), raw };
}

export function buildHref(lang: Lang, path: string, query?: URLSearchParams | Record<string, string>): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  const qs = query ? new URLSearchParams(query as Record<string, string>).toString() : "";
  return `#/${lang}${p === "/" ? "" : p}${qs ? `?${qs}` : ""}`;
}

let current = typeof window !== "undefined" ? window.location.hash : "";
const listeners = new Set<() => void>();
const scrollPositions = new Map<string, number>();
let forwardNav = false;
let lastPath = "";

function onHashChange() {
  const prev = current;
  current = window.location.hash;
  const prevPath = prev.split("?")[0];
  const nextPath = current.split("?")[0];
  const nextKey = current;
  if (forwardNav) {
    // New navigation: scroll to top unless only the query changed (filters, sort).
    if (prevPath !== nextPath) window.scrollTo(0, 0);
  } else {
    // Back/forward: restore where the visitor was (e.g. PLP after viewing a product).
    restoreScroll(scrollPositions.get(nextKey) ?? 0);
  }
  forwardNav = false;
  lastPath = nextPath;
  for (const l of listeners) l();
}

function restoreScroll(y: number) {
  let tries = 0;
  const attempt = () => {
    if (document.documentElement.scrollHeight - window.innerHeight >= y || tries > 40) {
      window.scrollTo(0, y);
      return;
    }
    tries++;
    setTimeout(attempt, 50);
  };
  requestAnimationFrame(attempt);
}

let installed = false;
export function installRouter() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  current = window.location.hash;
  lastPath = current.split("?")[0];
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", onHashChange);
  window.addEventListener(
    "scroll",
    () => {
      scrollPositions.set(window.location.hash, window.scrollY);
    },
    { passive: true },
  );
  // Clicking an in-app link counts as forward navigation.
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href");
      if (href && href.startsWith("#/")) forwardNav = true;
    },
    true,
  );
}

export function navigate(href: string, opts: { replace?: boolean } = {}) {
  forwardNav = true;
  if (opts.replace) {
    const url = `${window.location.pathname}${window.location.search}${href}`;
    window.history.replaceState(null, "", url);
    onHashChange();
  } else {
    window.location.hash = href.replace(/^#/, "");
  }
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useHash(): string {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => "",
  );
}

export function currentPathKey() {
  return lastPath;
}
