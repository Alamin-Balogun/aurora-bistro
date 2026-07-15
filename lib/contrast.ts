export const TOKENS = {
  dark: {
    'bg': '#0F0F0F',
    'surface': '#1A1A1A',
    'text-primary': '#FFFFFF',
    'text-muted': '#A0A0A0',
    'accent-text': '#C8A96A',
    'accent-fill': '#C8A96A',
  },
  light: {
    'bg': '#FAF7F1',
    'surface': '#FFFFFF',
    'text-primary': '#1A1614',
    'text-muted': '#6B6259',
    'accent-text': '#8A6D2F',
    'accent-fill': '#C8A96A',
  },
} as const satisfies Record<string, Record<string, string>>;

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = luminance(hex1);
  const l2 = luminance(hex2);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
