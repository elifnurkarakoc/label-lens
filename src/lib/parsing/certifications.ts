import { normalizeText } from '@/lib/matching/normalize';
import { findNormalizedOccurrences } from '@/lib/matching/occurrences';

export const certificationKeys = ['oeko-tex', 'gots', 'organic'] as const;
export type CertificationKey = (typeof certificationKeys)[number];

const CERTIFICATION_TERMS: Record<CertificationKey, string[]> = {
  'oeko-tex': ['oeko tex', 'oekotex', 'öko tex'],
  gots: ['gots', 'global organic textile standard'],
  organic: ['organik', 'organic', 'bio', 'biologique', 'ökologisch'],
};

export function detectCertifications(text: string): CertificationKey[] {
  const normalized = normalizeText(text, 'english');
  const normalizedTurkish = normalizeText(text, 'turkish');
  return certificationKeys.filter((key) =>
    CERTIFICATION_TERMS[key].some((term) => {
      const english = normalizeText(term, 'english').value;
      const turkish = normalizeText(term, 'turkish').value;
      return (
        findNormalizedOccurrences(normalized, english).length > 0 ||
        findNormalizedOccurrences(normalizedTurkish, turkish).length > 0
      );
    }),
  );
}
