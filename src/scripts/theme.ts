export const THEMES = ['light', 'paper', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = {
  light: 'Precision Light',
  paper: 'Warm Paper',
  dark: 'Precision Dark',
};

const STORAGE_KEY = 'theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'paper' || value === 'dark';
}

export function getCurrentTheme(): Theme {
  const attr = document.documentElement.dataset.theme;
  if (isTheme(attr)) return attr;
  return 'paper';
}

export function getNextTheme(current: Theme): Theme {
  const index = THEMES.indexOf(current);
  return THEMES[(index + 1) % THEMES.length];
}

export function applyTheme(theme: Theme, persist = true): void {
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted browsing contexts
    }
  }
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = theme === 'dark' ? '#111113' : theme === 'paper' ? '#FAF9F5' : '#FBFBFC';
  }
  window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
}

export function cycleTheme(): Theme {
  const next = getNextTheme(getCurrentTheme());
  applyTheme(next, true);
  return next;
}
