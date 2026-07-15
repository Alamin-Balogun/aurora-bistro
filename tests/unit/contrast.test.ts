import { describe, it, expect } from 'vitest';
import { contrastRatio, TOKENS } from '@/lib/contrast';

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
