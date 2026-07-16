import { describe, it, expect } from 'vitest';
import { MENU, dishesByCategory, dishById, formatPrice, FEATURED_IDS, PREVIEW_IDS } from '@/lib/data/menu';

describe('canonical menu data', () => {
  it('prices the ribeye at 36,000', () => {
    expect(dishById('grilled-ribeye-steak')?.price).toBe(36000);
  });

  it('prices lamb chops at 32,000', () => {
    expect(dishById('lamb-chops')?.price).toBe(32000);
  });

  it('has no seafood risotto', () => {
    expect(MENU.find((d) => d.id === 'seafood-risotto')).toBeUndefined();
  });

  it('has burrata caprese at 14,000, not burrata salad', () => {
    expect(dishById('burrata-caprese')?.price).toBe(14000);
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
  it('formats a fixed price in Naira with thousands grouping', () => {
    expect(formatPrice(dishById('grilled-ribeye-steak')!)).toBe('₦36,000');
  });

  it('prefixes "From" for open-ended prices', () => {
    expect(formatPrice(dishById('red-wine')!)).toBe('From ₦9,000');
  });
});

describe('FEATURED_IDS and PREVIEW_IDS', () => {
  it('FEATURED_IDS has exactly 4 entries', () => {
    expect(FEATURED_IDS).toHaveLength(4);
  });

  it('PREVIEW_IDS has exactly 5 entries', () => {
    expect(PREVIEW_IDS).toHaveLength(5);
  });

  // Test each FEATURED_IDS id resolves to a dish
  FEATURED_IDS.forEach((id) => {
    it(`FEATURED_IDS id "${id}" resolves to a defined dish`, () => {
      expect(dishById(id)).toBeDefined();
    });
  });

  // Test each PREVIEW_IDS id resolves to a dish
  PREVIEW_IDS.forEach((id) => {
    it(`PREVIEW_IDS id "${id}" resolves to a defined dish`, () => {
      expect(dishById(id)).toBeDefined();
    });
  });

  it('FEATURED_IDS and PREVIEW_IDS have no overlap', () => {
    const featured: readonly string[] = FEATURED_IDS;
    const preview: readonly string[] = PREVIEW_IDS;

    for (const id of featured) {
      expect(preview.includes(id)).toBe(false);
    }
  });
});
