'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import type { Severity } from '@/lib/domain';
import { severityChipClass } from '@/components/analysis/verdict-styles';

const severities: Severity[] = ['avoid', 'caution'];

export function SeverityPicker({ value, onChange, legend }: { value: Severity; onChange: (severity: Severity) => void; legend: string }) {
  const t = useTranslations('Severity');
  const name = useId();
  return (
    <fieldset className="flex items-center gap-2">
      <legend className="sr-only">{legend}</legend>
      {severities.map((severity) => {
        const selected = value === severity;
        return (
          <label
            key={severity}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 px-3 text-sm font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus ${
              selected ? severityChipClass[severity] : 'border-rule text-ink-muted'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={severity}
              checked={selected}
              onChange={() => onChange(severity)}
              className="sr-only"
            />
            {t(severity)}
          </label>
        );
      })}
    </fieldset>
  );
}
