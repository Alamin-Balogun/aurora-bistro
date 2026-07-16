import { THEME_KEY, DEFAULT_THEME } from '@/lib/theme';

const script = `
(function() {
  try {
    var t = localStorage.getItem('${THEME_KEY}');
    if (t !== 'dark' && t !== 'light') {
      t = window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light' : '${DEFAULT_THEME}';
    }
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
