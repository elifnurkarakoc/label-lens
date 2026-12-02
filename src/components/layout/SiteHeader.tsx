import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';

const navItems = [
  { href: '/scan', key: 'scan' },
  { href: '/read-label', key: 'readLabel' },
  { href: '/my-list', key: 'myList' },
  { href: '/guide', key: 'guide' },
  { href: '/about', key: 'about' },
] as const;

export async function SiteHeader() {
  const t = await getTranslations();

  return (
    <header className="border-b-[6px] border-rule-strong bg-paper">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 pt-3 pb-2">
        <Link href="/" className="group flex flex-col leading-none" aria-label={t('Brand.homeLink')}>
          <span className="font-display text-[1.75rem] font-extrabold uppercase tracking-tight">{t('Brand.name')}</span>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">{t('Brand.tagline')}</span>
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </div>
      <nav aria-label={t('Nav.primary')} className="mx-auto max-w-3xl px-2">
        <ul className="flex gap-0.5 overflow-x-auto text-sm font-semibold whitespace-nowrap [scrollbar-width:none]">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="inline-flex min-h-11 items-center px-2 hover:underline underline-offset-4">
                {t(`Nav.${item.key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
