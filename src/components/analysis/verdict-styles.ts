import type { VerdictLevel } from '@/lib/matching/verdict';
import type { Severity } from '@/lib/domain';
import { AvoidIcon, CautionIcon, ClearIcon, ListIcon, UnknownIcon } from '@/components/ui/icons';

export const verdictStyles: Record<VerdictLevel, { container: string; band: string; text: string }> = {
  avoid: { container: 'bg-avoid-bg', band: 'bg-avoid-line', text: 'text-avoid-fg' },
  caution: { container: 'bg-caution-bg', band: 'bg-caution-line', text: 'text-caution-fg' },
  'no-match': { container: 'bg-clear-bg', band: 'bg-clear-line', text: 'text-clear-fg' },
  unknown: { container: 'bg-unknown-bg', band: 'bg-unknown-line', text: 'text-unknown-fg' },
  'empty-list': { container: 'bg-card', band: 'bg-ink', text: 'text-ink' },
};

export const verdictIcons = {
  avoid: AvoidIcon,
  caution: CautionIcon,
  'no-match': ClearIcon,
  unknown: UnknownIcon,
  'empty-list': ListIcon,
} as const;

export const severityChipClass: Record<Severity, string> = {
  avoid: 'bg-avoid-bg text-avoid-fg border-avoid-line',
  caution: 'bg-caution-bg text-caution-fg border-caution-line',
};

export const highlightClass: Record<Severity, string> = {
  avoid: 'bg-avoid-bg text-avoid-fg decoration-avoid-line',
  caution: 'bg-caution-bg text-caution-fg decoration-caution-line',
};
