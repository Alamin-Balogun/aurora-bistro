export const TOKENS = {
  dark: {
    'bg': '#0F0F0F',
    'surface': '#1A1A1A',
    'text-primary': '#FFFFFF',
    'text-muted': '#A0A0A0',
    'accent-text': '#C8A96A',
    'accent-fill': '#C8A96A',
    'danger': '#F87171',
  },
  light: {
    'bg': '#FAF7F1',
    'surface': '#FFFFFF',
    'text-primary': '#1A1614',
    'text-muted': '#6B6259',
    'accent-text': '#8A6D2F',
    'accent-fill': '#C8A96A',
    'danger': '#B91C1C',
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

/**
 * Flatten a translucent colour over an opaque one, returning the colour the
 * eye actually sees. Source-over compositing, the same maths the browser does.
 *
 * This exists because token-vs-token contrast is not the whole story: any
 * alpha-suffixed Tailwind background utility means the real background is a
 * blend of the token and whatever sits behind it. FavoriteHeart's chip floats
 * over dish photography,
 * so its contrast has to be checked against the *composited* backdrop, not
 * against `--bg`. Checking only the token is how a 1.76:1 control shipped.
 *
 * `alpha` is 0..1.
 */
export function composite(fg: string, bg: string, alpha: number): string {
  const f = fg.replace('#', '');
  const b = bg.replace('#', '');
  const mix = (i: number) => {
    const fv = parseInt(f.slice(i * 2, i * 2 + 2), 16);
    const bv = parseInt(b.slice(i * 2, i * 2 + 2), 16);
    return Math.round(fv * alpha + bv * (1 - alpha))
      .toString(16)
      .padStart(2, '0');
  };
  return `#${mix(0)}${mix(1)}${mix(2)}`;
}

/**
 * Extremes of the moody warm-toned dish photography the chips float over:
 * near-black shadow, warm near-white highlight (a plate rim). A control
 * overlaying a photo must hold up against both — the photo is not a token and
 * cannot be assumed.
 */
export const PHOTO_EXTREMES = {
  shadow: '#141210',
  highlight: '#EDE6DA',
} as const;
