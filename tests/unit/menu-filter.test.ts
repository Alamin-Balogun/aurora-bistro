import { describe, it, expect } from 'vitest';
import { MENU, dishesByCategory, dishById, formatPrice } from '@/lib/data/menu';

describe('canonical menu data', () => {
  it('prices the ribeye at 36, not 38', () => {
    expect(dishById('grilled-ribeye-steak')?.price).toBe(36);
  });

  it('prices lamb chops at 32, not 36', () => {
    expect(dishById('lamb-chops')?.price).toBe(32);
  });

  it('has no seafood risotto', () => {
    expect(MENU.find((d) => d.id === 'seafood-risotto')).toBeUndefined();
  });

  it('has burrata caprese at 14, not burrata salad at 16', () => {
    expect(dishById('burrata-caprese')?.price).toBe(14);
    expect(dishById('burrata-salad')).toBeUndefined();
  });

  it('has exactly four dishes per category', () => {
    for (const c of ['starters', 'mains', 'desserts', 'drinks'] as const) {
      expect(dishesByCategory(c)).toHaveLength(4);
    }
  });

  it('gives every dish a unique id', () => {
    expect(new Set(MENU.map((d) => d.id)).size).toBe(MENU.length);
  });
});

describe('formatPrice', () => {
  it('formats a fixed price', () => {
    expect(formatPrice(dishById('grilled-ribeye-steak')!)).toBe('$36.00');
  });

  it('prefixes "From" for open-ended prices', () => {
    expect(formatPrice(dishById('red-wine')!)).toBe('From $9.00');
  });
});
