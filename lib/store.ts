// Single data-access layer over localStorage. Every read/write goes through here.
// Falls back to in-memory storage when localStorage is unavailable (private mode, blocked).
"use client";

export const PREFIX = "zz:";
export const SCHEMA_VERSION = "4";

const memory = new Map<string, string>();
const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();
let version = 0;
let persistent = true;

function probe(): boolean {
  try {
    const k = `${PREFIX}__probe`;
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

export function initStorage(): { persistent: boolean } {
  persistent = typeof window !== "undefined" && probe();
  if (persistent) {
    window.addEventListener("storage", (e) => {
      // Sync between tabs: another tab changed a key.
      if (e.key === null || e.key.startsWith(PREFIX)) {
        if (e.key) cache.delete(e.key);
        else cache.clear();
        emit();
      }
    });
  }
  return { persistent };
}

export function isPersistent() {
  return persistent;
}

function rawGet(key: string): string | null {
  if (!persistent) return memory.get(key) ?? null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function rawSet(key: string, value: string) {
  memory.set(key, value);
  if (!persistent) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Quota exceeded or blocked: keep working from memory.
  }
}

function rawRemove(key: string) {
  memory.delete(key);
  if (!persistent) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function read<T>(key: string, fallback: T): T {
  const k = PREFIX + key;
  if (cache.has(k)) return cache.get(k) as T;
  const raw = rawGet(k);
  if (raw === null) return fallback;
  try {
    const v = JSON.parse(raw) as T;
    cache.set(k, v);
    return v;
  } catch {
    return fallback;
  }
}

export function write<T>(key: string, value: T, silent = false) {
  const k = PREFIX + key;
  cache.set(k, value);
  rawSet(k, JSON.stringify(value));
  if (!silent) emit();
}

export function remove(key: string) {
  const k = PREFIX + key;
  cache.delete(k);
  rawRemove(k);
  emit();
}

export function allKeys(): string[] {
  const keys = new Set<string>(memory.keys());
  if (persistent) {
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k) keys.add(k);
      }
    } catch {
      /* ignore */
    }
  }
  return [...keys].filter((k) => k.startsWith(PREFIX));
}

/** Remove every zz: key (used by "Reset demo"). */
export function clearAll() {
  for (const k of allKeys()) rawRemove(k);
  memory.clear();
  cache.clear();
}

export function emit() {
  version++;
  for (const l of listeners) l();
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getVersion() {
  return version;
}
