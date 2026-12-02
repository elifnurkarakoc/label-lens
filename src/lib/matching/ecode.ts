const E_CODE_PATTERN = /^e\s*[-.]?\s*(\d{3,4})\s*([a-z])?\s*(?:\(?\s*(i{1,3}|iv|v|vi{0,3}|ix|x)\s*\)?)?$/;

export type NormalizedECode = { term: string; tag: string };

export function normalizeECode(input: string): NormalizedECode | null {
  const compact = input.normalize('NFC').trim().toLowerCase();
  const match = E_CODE_PATTERN.exec(compact);
  if (!match) return null;
  const [, digits, letter = '', roman = ''] = match;
  const term = `e${digits}${letter}${roman}`;
  return { term, tag: `en:${term}` };
}

export function displayECode(term: string): string {
  return term.toUpperCase();
}
