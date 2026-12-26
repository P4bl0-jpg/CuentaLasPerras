export const THEME_KEY = 'cuentalasperras_theme';

export const DEFAULT_THEME = {
  preset: 'esmeralda',
  bg: '#020617',
  surface: '#0f172a',
  border: '#1e293b',
  text: '#f1f5f9',
  muted: '#94a3b8',
  accent: '#10b981',
  income: '#34d399',
  expense: '#fb7185'
};

export const THEME_PRESETS = {
  esmeralda: {
    label: 'Esmeralda',
    bg: '#020617',
    surface: '#0f172a',
    border: '#1e293b',
    text: '#f1f5f9',
    muted: '#94a3b8',
    accent: '#10b981',
    income: '#34d399',
    expense: '#fb7185'
  },
  oceano: {
    label: 'Océano',
    bg: '#040b18',
    surface: '#0b192f',
    border: '#1d3557',
    text: '#eef6ff',
    muted: '#8ea8c3',
    accent: '#38bdf8',
    income: '#2dd4bf',
    expense: '#f87171'
  },
  morado: {
    label: 'Cyberpunk',
    bg: '#0d0618',
    surface: '#190e2e',
    border: '#321c59',
    text: '#f5f0ff',
    muted: '#a78bfa',
    accent: '#d946ef',
    income: '#22d3ee',
    expense: '#fb7185'
  },
  atardecer: {
    label: 'Atardecer',
    bg: '#140c0a',
    surface: '#221512',
    border: '#422821',
    text: '#fef3c7',
    muted: '#d6a99a',
    accent: '#f97316',
    income: '#4ade80',
    expense: '#f43f5e'
  },
  claro: {
    label: 'Modo Claro',
    bg: '#f1f5f9',
    surface: '#ffffff',
    border: '#e2e8f0',
    text: '#0f172a',
    muted: '#64748b',
    accent: '#059669',
    income: '#16a34a',
    expense: '#e11d48'
  }
};

export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved ? { ...DEFAULT_THEME, ...JSON.parse(saved) } : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(theme) {
  const root = document.documentElement;
  root.style.setProperty('--clp-bg', theme.bg);
  root.style.setProperty('--clp-surface', theme.surface);
  root.style.setProperty('--clp-border', theme.border);
  root.style.setProperty('--clp-text', theme.text);
  root.style.setProperty('--clp-muted', theme.muted);
  root.style.setProperty('--clp-accent', theme.accent);
  root.style.setProperty('--clp-income', theme.income);
  root.style.setProperty('--clp-expense', theme.expense);
}