import { describe, it, expect } from 'vitest';
import { composite, contrastRatio, PHOTO_EXTREMES, TOKENS } from '@/lib/contrast';

describe('contrastRatio', () => {
  it('computes known reference pairs', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 1);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 1);
  });

  it('proves brand gold fails as text on light bg (the reason accent splits)', () => {
    expect(contrastRatio('#C8A96A', '#FAF7F1')).toBeLessThan(4.5);
  });
});

describe('token contrast meets WCAG AA in both themes', () => {
  type TokenKey = keyof typeof TOKENS['dark'];
  const pairs: Array<[TokenKey, TokenKey]> = [
    ['text-primary', 'bg'],
    ['text-primary', 'surface'],
    ['text-muted', 'bg'],
    ['text-muted', 'surface'],
    ['accent-text', 'bg'],
    ['accent-text', 'surface'],
    // Form-validation error text (Task 12). Errors render on both the page
    // (bg) and the form surface, so both must clear AA in both themes — a new
    // palette token is not proven until the suite says so.
    ['danger', 'bg'],
    ['danger', 'surface'],
  ];

  for (const theme of ['dark', 'light'] as const) {
    for (const [fg, bg] of pairs) {
      it(`${theme}: ${fg} on ${bg} >= 4.5`, () => {
        const ratio = contrastRatio(TOKENS[theme][fg], TOKENS[theme][bg]);
        expect(ratio).toBeGreaterThanOrEqual(4.5);
      });
    }

    it(`${theme}: dark text on accent-fill >= 4.5 (button legibility)`, () => {
      const ratio = contrastRatio('#0F0F0F', TOKENS[theme]['accent-fill']);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }
});

// FavoriteHeart floats a translucent chip over dish photography. Two separate
// bugs shipped here and both are locked below, because the suite above could
// not have caught either one: it only ever compares one opaque token against
// another, and this control is neither opaque nor purely token-coloured.
//
//   1. The filled heart used accent-fill (#C8A96A). On ivory that is 2.10:1 —
//      it fails even against a *fully opaque* light-mode chip.
//   2. The chip was bg/60. At 60% the photo bleeds through hard enough to sink
//      the filled heart to 1.76:1 in light mode over a shadow, and to drag the
//      whole control to ~2.2:1 in DARK mode over a bright plate rim — so the
//      alpha bug fails in both themes, in opposite directions.
//
// A heart is a graphical control, so the bar is WCAG 1.4.11's 3:1, not 4.5:1.
describe('FavoriteHeart chip contrast over photography', () => {
  const CHIP_ALPHA = 0.9;
  const UI_MIN = 3;

  for (const theme of ['dark', 'light'] as const) {
    for (const [backdropName, backdrop] of Object.entries(PHOTO_EXTREMES)) {
      // What the eye actually sees behind the icon: the bg token at 90% over
      // the photo underneath.
      const chip = composite(TOKENS[theme]['bg'], backdrop, CHIP_ALPHA);

      it(`${theme}: filled heart (accent-text) over a photo ${backdropName} >= ${UI_MIN}`, () => {
        expect(contrastRatio(TOKENS[theme]['accent-text'], chip)).toBeGreaterThanOrEqual(UI_MIN);
      });

      it(`${theme}: unfilled heart (text-muted) over a photo ${backdropName} >= ${UI_MIN}`, () => {
        expect(contrastRatio(TOKENS[theme]['text-muted'], chip)).toBeGreaterThanOrEqual(UI_MIN);
      });
    }
  }

  it('proves accent-fill would fail as the filled heart in light mode', () => {
    const chip = composite(TOKENS.light['bg'], PHOTO_EXTREMES.shadow, CHIP_ALPHA);
    expect(contrastRatio(TOKENS.light['accent-fill'], chip)).toBeLessThan(UI_MIN);
  });

  it('proves a 60% chip would fail even with the correct accent-text token', () => {
    const chip = composite(TOKENS.light['bg'], PHOTO_EXTREMES.shadow, 0.6);
    expect(contrastRatio(TOKENS.light['accent-text'], chip)).toBeLessThan(UI_MIN);
  });

  it('proves a 60% chip also fails in dark mode over a bright plate', () => {
    const chip = composite(TOKENS.dark['bg'], PHOTO_EXTREMES.highlight, 0.6);
    expect(contrastRatio(TOKENS.dark['accent-text'], chip)).toBeLessThan(UI_MIN);
  });
});

describe('composite', () => {
  it('is a no-op at full opacity', () => {
    expect(composite('#C8A96A', '#000000', 1)).toBe('#c8a96a');
  });

  it('returns the backdrop at zero opacity', () => {
    expect(composite('#C8A96A', '#123456', 0)).toBe('#123456');
  });

  it('blends halfway at 50%', () => {
    expect(composite('#FFFFFF', '#000000', 0.5)).toBe('#808080');
  });
});
