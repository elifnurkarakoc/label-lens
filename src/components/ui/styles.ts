type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-[var(--radius-label)] transition-colors select-none disabled:opacity-50 disabled:cursor-not-allowed min-h-11';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-paper border-2 border-ink hover:opacity-90',
  secondary: 'bg-card text-ink border-2 border-ink hover:bg-paper-deep',
  ghost: 'text-ink border-2 border-transparent hover:bg-paper-deep underline-offset-4',
};

const sizes: Record<ButtonSize, string> = {
  md: 'px-4 py-2 text-base',
  lg: 'px-5 py-3.5 text-lg',
};

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra = ''): string {
  return [base, variants[variant], sizes[size], extra].filter(Boolean).join(' ');
}

export const inputClass =
  'w-full min-h-11 rounded-[var(--radius-label)] border-2 border-ink bg-card px-3 py-2 text-base text-ink placeholder:text-ink-muted';

export const sectionHeadingClass = 'font-display text-2xl font-extrabold uppercase tracking-wide leading-tight';

export const eyebrowClass = 'text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted';

export const linkClass = 'underline underline-offset-4 decoration-1 hover:decoration-2';
