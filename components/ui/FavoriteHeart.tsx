'use client';

import { Heart } from 'lucide-react';
import { useFavorites } from '@/lib/favorites';

type Props = {
  dishId: string;
  dishName: string;
  className?: string;
};

// `ready` (see lib/favorites.ts) keeps the heart unfilled until after
// hydration, so the server-rendered markup and the first client render
// always agree — no mismatch, no flash of a differently-labelled button.
export function FavoriteHeart({ dishId, dishName, className = '' }: Props) {
  const { isFavorite, toggle, ready } = useFavorites();
  const on = ready && isFavorite(dishId);

  return (
    <button
      type="button"
      onClick={() => toggle(dishId)}
      aria-pressed={on}
      aria-label={`${on ? 'Remove' : 'Add'} ${dishName} ${on ? 'from' : 'to'} favorites`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-hairline
                 bg-bg/60 p-2 backdrop-blur-sm transition-colors hover:border-accent-fill
                 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                 ${className}`}
    >
      <Heart
        className={`h-4 w-4 transition-all ${on ? 'fill-accent-fill text-accent-fill' : 'text-muted'}`}
        aria-hidden
      />
    </button>
  );
}
