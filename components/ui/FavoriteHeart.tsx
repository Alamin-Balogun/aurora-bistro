'use client';

import { Heart } from 'lucide-react';
import { useFavorites } from '@/lib/favorites';

type Props = {
  dishId: string;
  dishName: string;
  className?: string;
};

// The heart renders unfilled on the server and fills only after hydration —
// see lib/favorites.ts for the mechanism. No `ready` flag is needed: the
// favorites store's own server snapshot is already empty, so the first client
// render agrees with the server markup by construction.
//
// Colour roles are load-bearing, not cosmetic. The filled heart uses `accent`
// (--accent-text, which darkens to #8A6D2F in light mode), NOT `accent-fill`:
// #C8A96A on ivory is 2.10:1, under the 3:1 WCAG 1.4.11 bar for a graphical
// control. The chip is bg/90 rather than bg/60 for the same reason — at 60%
// the dish photo bleeds through far enough to sink the filled heart to 1.76:1
// in light mode (and the whole control to ~2.2:1 in dark mode over a bright
// plate). At 90% every state clears 3:1 in both themes against both a
// near-black and a near-white backdrop. tests/unit/contrast.test.ts locks this.
export function FavoriteHeart({ dishId, dishName, className = '' }: Props) {
  const { isFavorite, toggle } = useFavorites();
  const on = isFavorite(dishId);

  return (
    <button
      type="button"
      onClick={() => toggle(dishId)}
      aria-pressed={on}
      aria-label={`${on ? 'Remove' : 'Add'} ${dishName} ${on ? 'from' : 'to'} favorites`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-hairline
                 bg-bg/90 p-2 backdrop-blur-sm transition-colors hover:border-accent-fill
                 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                 ${className}`}
    >
      <Heart
        className={`h-4 w-4 transition-all ${on ? 'fill-accent text-accent' : 'text-muted'}`}
        aria-hidden
      />
    </button>
  );
}
