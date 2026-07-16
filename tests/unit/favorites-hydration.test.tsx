import { describe, it, expect, beforeEach, afterEach, vi, type MockInstance } from 'vitest';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act } from 'react';
import { FavoriteHeart } from '@/components/ui/FavoriteHeart';
import { FAVORITES_KEY } from '@/lib/favorites';

// The 6 tests in favorites.test.ts cannot reach the code path this file
// covers. `renderHook` does a plain client render (createRoot), so React's
// `isHydrating` is never true, `getServerSnapshot` is never called, and
// `getSnapshot` runs on the very first render. Under that setup the store's
// entire server/client split is dead code: it was verified that making
// `getServerSnapshot` throw outright still left all 6 passing.
//
// Since hydration-safety is the whole reason useFavorites is built on
// useSyncExternalStore rather than reading localStorage at render, it needs a
// test that actually hydrates. These do renderToString -> hydrateRoot, which
// is the real sequence a visitor's browser performs.

function ssr(markup: string) {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.appendChild(host);
  return host;
}

type ErrorSpy = MockInstance<(...args: unknown[]) => void>;

// React reports a recoverable hydration mismatch through console.error. Scoped
// to hydration wording so an unrelated dev warning can't fail these under a
// misleading name — same rule as tests/e2e/motion.spec.ts.
function hydrationErrorsFrom(spy: ErrorSpy): string[] {
  return spy.mock.calls.map((args) => String(args[0])).filter((msg) => /hydrat/i.test(msg));
}

let errorSpy: ErrorSpy;

beforeEach(() => {
  localStorage.clear();
  errorSpy = vi.spyOn(console, "error").mockImplementation(() => {}) as unknown as ErrorSpy;
});

afterEach(() => {
  errorSpy.mockRestore();
  document.body.innerHTML = '';
});

describe('FavoriteHeart hydration', () => {
  it('renders unfilled on the server even when the dish is already favourited', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(['ribeye']));

    // The server has no localStorage. The markup must reflect that, or the
    // client's hydration render will disagree with it.
    const html = renderToString(<FavoriteHeart dishId="ribeye" dishName="Ribeye" />);

    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('Add Ribeye to favorites');
  });

  it('hydrates without a mismatch, then fills the saved heart', async () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(['ribeye']));

    const html = renderToString(<FavoriteHeart dishId="ribeye" dishName="Ribeye" />);
    const host = ssr(html);
    const button = host.querySelector('button')!;

    // Pre-hydration, the SSR markup says unfilled.
    expect(button.getAttribute('aria-pressed')).toBe('false');

    await act(async () => {
      hydrateRoot(host, <FavoriteHeart dishId="ribeye" dishName="Ribeye" />);
    });

    // React re-invokes getSnapshot in a passive effect after commit and
    // re-renders on disagreement. That — not any `ready` flag — is what fills
    // the heart. If useFavorites ever reads localStorage during render
    // instead, the assertion below still passes but the mismatch assertion
    // after it fails, which is exactly the distinction that matters.
    expect(host.querySelector('button')!.getAttribute('aria-pressed')).toBe('true');

    expect(hydrationErrorsFrom(errorSpy)).toEqual([]);
  });

  it('hydrates a never-favourited dish without a mismatch and leaves it unfilled', async () => {
    const html = renderToString(<FavoriteHeart dishId="lamb-chops" dishName="Lamb Chops" />);
    const host = ssr(html);

    await act(async () => {
      hydrateRoot(host, <FavoriteHeart dishId="lamb-chops" dishName="Lamb Chops" />);
    });

    // Server snapshot and client snapshot agree here (both empty), so this
    // must settle without any re-render at all.
    expect(host.querySelector('button')!.getAttribute('aria-pressed')).toBe('false');

    expect(hydrationErrorsFrom(errorSpy)).toEqual([]);
  });

  it('survives corrupt localStorage through a full hydration', async () => {
    localStorage.setItem(FAVORITES_KEY, 'not json{{');

    const html = renderToString(<FavoriteHeart dishId="ribeye" dishName="Ribeye" />);
    const host = ssr(html);

    await act(async () => {
      hydrateRoot(host, <FavoriteHeart dishId="ribeye" dishName="Ribeye" />);
    });

    expect(host.querySelector('button')!.getAttribute('aria-pressed')).toBe('false');
  });
});

// contrast.test.ts proves the *maths* — that accent-text over a 90% chip
// clears 3:1 and that accent-fill over the same chip does not. It cannot prove
// this component spends the token it proved safe. Nothing bound the two, which
// is precisely how a 2.10:1 heart shipped past a passing contrast suite.
// These assertions are that binding.
//
// They are deliberately class-level rather than computed-style: no route
// renders a DishCard until Task 8/9, so there is nothing for Playwright to
// measure yet. Task 9 should add a real getComputedStyle check over a Menu
// thumbnail in both themes and can then retire these.
describe('FavoriteHeart spends the contrast-proven tokens', () => {
  it('fills with accent-text, never the undarkened accent-fill', async () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(['ribeye']));
    const host = ssr(renderToString(<FavoriteHeart dishId="ribeye" dishName="Ribeye" />));

    await act(async () => {
      hydrateRoot(host, <FavoriteHeart dishId="ribeye" dishName="Ribeye" />);
    });

    const icon = host.querySelector('svg')!;
    expect(icon.getAttribute('class')).toContain('fill-accent');
    expect(icon.getAttribute('class')).toContain('text-accent');
    // `accent-fill` stays #C8A96A in light mode — 2.10:1 on the chip.
    expect(icon.getAttribute('class')).not.toContain('accent-fill');
  });

  it('floats on a 90% chip, not the 60% one that failed in both themes', () => {
    const html = renderToString(<FavoriteHeart dishId="ribeye" dishName="Ribeye" />);
    expect(html).toContain('bg-bg/90');
    expect(html).not.toContain('bg-bg/60');
  });
});
