'use client';

import { useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { MoonIcon, SunIcon, SystemThemeIcon } from '@/components/ui/icons';
import { THEME_STORAGE_KEY, themeChoices, type ThemeChoice } from './theme';

const listeners = new Set<() => void>();

function readTheme(): ThemeChoice {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

function writeTheme(choice: ThemeChoice) {
  if (choice === 'system') {
    localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.removeAttribute('data-theme');
  } else {
    localStorage.setItem(THEME_STORAGE_KEY, choice);
    document.documentElement.setAttribute('data-theme', choice);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const icons = { system: SystemThemeIcon, light: SunIcon, dark: MoonIcon } as const;

export function ThemeToggle() {
  const t = useTranslations('Theme');
  const current = useSyncExternalStore(subscribe, readTheme, () => 'system' as ThemeChoice);
  const next = themeChoices[(themeChoices.indexOf(current) + 1) % themeChoices.length] ?? 'system';
  const Icon = icons[current];

  return (
    <button
      type="button"
      onClick={() => writeTheme(next)}
      className="inline-flex size-11 items-center justify-center rounded-[var(--radius-label)] border-2 border-transparent hover:border-rule"
      aria-label={t('toggle', { current: t(current) })}
      title={t('toggle', { current: t(current) })}
    >
      <Icon size={22} />
    </button>
  );
}
