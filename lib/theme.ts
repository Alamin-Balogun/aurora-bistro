export type Theme = 'dark' | 'light';
export const THEME_KEY = 'aurora-theme';
export const DEFAULT_THEME: Theme = 'dark';

export function isTheme(v: unknown): v is Theme {
  return v === 'dark' || v === 'light';
}
