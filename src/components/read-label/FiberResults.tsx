'use client';

import { useTranslations } from 'next-intl';
import type { FiberParseResult } from '@/lib/parsing/fibers';
import type { CertificationKey } from '@/lib/parsing/certifications';
import { BadgeIcon, CautionIcon } from '@/components/ui/icons';

export function FiberResults({ parsed, certifications }: { parsed: FiberParseResult; certifications: CertificationKey[] }) {
  const t = useTranslations();

  return (
    <div className="space-y-4">
      <section className="label-card p-4" aria-labelledby="fibers-heading">
        <h3 id="fibers-heading" className="border-b-[6px] border-rule-strong pb-1 font-display text-2xl font-extrabold uppercase">
          {t('ReadLabel.fibersTitle')}
        </h3>
        {parsed.fibers.length === 0 ? (
          <p className="pt-3 text-ink-muted">{t('ReadLabel.noFibers')}</p>
        ) : (
          <>
            <table className="mt-1 w-full">
              <tbody>
                {parsed.fibers.map((fiber, index) => (
                  <tr key={`${fiber.name}-${index}`} className="border-b border-rule">
                    <th scope="row" className="py-2 text-left font-semibold">
                      {fiber.key ? t(`Fibers.${fiber.key}`) : fiber.name}
                    </th>
                    <td className="py-2 text-right font-mono">{t('ReadLabel.fiberPercent', { percent: fiber.percent })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="pt-2 text-right text-sm font-semibold">{t('ReadLabel.fiberTotal', { total: parsed.total })}</p>
            {!parsed.isComplete && (
              <p role="alert" className="mt-2 flex items-start gap-2 rounded bg-caution-bg p-2 text-sm font-semibold text-caution-fg">
                <CautionIcon size={18} className="mt-0.5 shrink-0" />
                {t('ReadLabel.fiberTotalWarning', { total: parsed.total })}
              </p>
            )}
          </>
        )}
      </section>

      {certifications.length > 0 && (
        <section aria-labelledby="certifications-heading">
          <h3 id="certifications-heading" className="text-sm font-bold uppercase tracking-wide">
            {t('ReadLabel.certificationsTitle')}
          </h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {certifications.map((certification) => (
              <li key={certification} className="inline-flex items-center gap-1.5 rounded-full border-2 border-clear-line bg-clear-bg px-3 py-1 text-sm font-bold text-clear-fg">
                <BadgeIcon size={18} />
                {t(`Certifications.${certification}`)}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-ink-muted">{t('ReadLabel.certificationsNote')}</p>
        </section>
      )}
    </div>
  );
}
