'use client';

import { useCallback, useSyncExternalStore } from 'react';

export const FAVORITES_KEY = 'aurora-favorites';

const EMPTY: string[] = [];

function readFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : EMPTY;
  } catch {
    return EMPTY;
  }
}

function sameArray(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

// Module-level, read-through cache. `getSnapshot` re-reads localStorage on
// every call but only publishes a new array reference when the contents
// actually changed (`useSyncExternalStore` requires a stable reference across
// calls that saw no change, or it re-renders forever). This keeps the store
// self-correcting: whatever wrote to localStorage last — this tab's `toggle`,
// or a test that set it directly — is what the next render sees.
let cache: string[] = EMPTY;

type Listener = () => void;
const listeners = new Set<Listener>();

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): string[] {
  const fresh = readFromStorage();
  if (!sameArray(fresh, cache)) cache = fresh;
  return cache;
}

function getServerSnapshot(): string[] {
  return EMPTY;
}

function write(next: string[]): void {
  cache = next;
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable (private mode, quota) — in-memory state still updates.
  }
  for (const listener of listeners) listener();
}

// `ready` is a second, trivial external store whose client snapshot (true)
// always differs from its server snapshot (false). React hydrates using the
// server snapshot — so the heart renders unfilled, matching the SSR markup —
// then, per React's documented useSyncExternalStore hydration behaviour,
// re-checks the client snapshot right after committing and re-renders if it
// differs. That gives the exact "flip once mounted" effect `ready` needs
// without a manual setState-in-effect (see Reveal.tsx for the render-time
// mismatch this project already shipped once by branching state at render).
function subscribeReady(): () => void {
  return () => {};
}
function getReadySnapshot(): boolean {
  return true;
}
function getReadyServerSnapshot(): boolean {
  return false;
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(subscribeReady, getReadySnapshot, getReadyServerSnapshot);

  const toggle = useCallback((id: string) => {
    const current = getSnapshot();
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    write(next);
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  return { favorites, isFavorite, toggle, ready };
}
