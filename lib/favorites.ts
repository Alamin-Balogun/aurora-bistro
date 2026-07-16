'use client';

import { useCallback, useSyncExternalStore } from 'react';

export const FAVORITES_KEY = 'aurora-favorites';

// `readonly` is load-bearing, not decoration. This array is handed out by
// reference from both `readFromStorage` and `getServerSnapshot` —
// useSyncExternalStore demands a stable identity across no-change calls, so
// every empty result is the *same* array. A consumer mutating what it got back
// would silently corrupt the module constant for every other consumer. The
// type stops that at compile time; the freeze stops anything that reaches it
// through an `any`.
const EMPTY: readonly string[] = Object.freeze([]);

function readFromStorage(): readonly string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : EMPTY;
  } catch {
    return EMPTY;
  }
}

function sameArray(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

// Module-level, read-through cache. `getSnapshot` re-reads localStorage on
// every call but only publishes a new array reference when the contents
// actually changed (`useSyncExternalStore` requires a stable reference across
// calls that saw no change, or it re-renders forever). This keeps the store
// self-correcting: whatever wrote to localStorage last — this tab's `toggle`,
// or a test that set it directly — is what the next render sees.
let cache: readonly string[] = EMPTY;

type Listener = () => void;
const listeners = new Set<Listener>();

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): readonly string[] {
  const fresh = readFromStorage();
  if (!sameArray(fresh, cache)) cache = fresh;
  return cache;
}

function getServerSnapshot(): readonly string[] {
  return EMPTY;
}

function write(next: readonly string[]): void {
  cache = next;
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable (private mode, quota) — in-memory state still updates.
  }
  for (const listener of listeners) listener();
}

// Hydration safety comes from the server/client snapshot split above, and
// needs no `ready` flag on top of it. React hydrates using `getServerSnapshot`
// (always EMPTY), so the markup React builds matches the SSR markup exactly —
// hearts unfilled. React then re-invokes `getSnapshot` in a passive effect
// after commit and re-renders if it disagrees, which is what fills the saved
// hearts. (Verified against React 19's mountSyncExternalStore ->
// updateStoreInstance -> checkIfSnapshotChanged -> forceStoreRerender path,
// not from memory.)
//
// An earlier version added a second store whose only job was to flip false ->
// true post-hydration. It was redundant: it rode on this exact mechanism, so
// it could never be more reliable than the mechanism itself, and because its
// snapshots always disagreed it forced one guaranteed extra re-render per
// mounted heart — 16 of them on the Menu page — even when nothing was
// favourited and there was nothing to reveal.
//
// Reading localStorage during render instead would be the real mistake: that's
// the render-time-branch class of bug this project already shipped once in
// Reveal.tsx.
export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((id: string) => {
    const current = getSnapshot();
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    write(next);
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  return { favorites, isFavorite, toggle };
}
