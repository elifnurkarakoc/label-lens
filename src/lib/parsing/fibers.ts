export const fiberKeys = [
  'cotton', 'polyester', 'elastane', 'polyamide', 'acrylic', 'viscose', 'modal', 'lyocell',
  'wool', 'linen', 'silk', 'cashmere', 'polypropylene', 'other',
] as const;
export type FiberKey = (typeof fiberKeys)[number];

export type Fiber = { name: string; key: FiberKey | null; percent: number };

export type FiberParseResult = {
  fibers: Fiber[];
  total: number;
  isComplete: boolean;
};

const FIBER_SYNONYMS: Record<FiberKey, string[]> = {
  cotton: ['pamuk', 'cotton', 'baumwolle', 'coton', 'algodon', 'algodón', 'cotone', 'katoen'],
  polyester: ['polyester', 'poliester', 'polyesters'],
  elastane: ['elastan', 'elastane', 'elasthan', 'spandex', 'lycra', 'elastam'],
  polyamide: ['polyamid', 'polyamide', 'poliamid', 'poliamida', 'poliammide', 'naylon', 'nylon', 'nailon'],
  acrylic: ['akrilik', 'acrylic', 'acryl', 'acrylique', 'acrilico', 'acrílico'],
  viscose: ['viskon', 'viscose', 'viskose', 'viscosa', 'rayon', 'viskoz'],
  modal: ['modal'],
  lyocell: ['lyocell', 'tencel', 'liyosel'],
  wool: ['yün', 'yun', 'wool', 'wolle', 'laine', 'lana', 'merinos', 'merino', 'wol'],
  linen: ['keten', 'linen', 'leinen', 'lin', 'lino', 'linnen'],
  silk: ['ipek', 'silk', 'seide', 'soie', 'seda', 'seta', 'zijde'],
  cashmere: ['kaşmir', 'kasmir', 'cashmere', 'kaschmir', 'cachemire'],
  polypropylene: ['polipropilen', 'polypropylene', 'polypropylen'],
  other: ['diğer', 'diger', 'other', 'andere', 'autres', 'otras', 'altre'],
};

const SYNONYM_LOOKUP = new Map<string, FiberKey>(
  fiberKeys.flatMap((key) => FIBER_SYNONYMS[key].map((synonym) => [synonym, key] as const)),
);

const COMPLETE_TOTAL_TOLERANCE = 0.5;

type PercentToken = { kind: 'percent'; value: number };
type WordToken = { kind: 'word'; text: string };
type Token = PercentToken | WordToken;

const TOKEN_PATTERN = /%\s*(\d{1,3}(?:[.,]\d+)?)|(\d{1,3}(?:[.,]\d+)?)\s*%|(\p{L}[\p{L}\p{M}-]*)/gu;
const OCR_DIGIT_FIXES: Record<string, string> = { o: '0', O: '0', l: '1', I: '1', S: '5', B: '8' };

function repairOcrDigits(text: string): string {
  return text
    .replace(/(\d)[oOlISB]+(?=\s*%)/g, (match) => Array.from(match, (char) => OCR_DIGIT_FIXES[char] ?? char).join(''))
    .replace(/(%\s*\d)([oOlISB]+)/g, (_match, head: string, tail: string) =>
      head + Array.from(tail, (char) => OCR_DIGIT_FIXES[char] ?? char).join(''),
    )
    .replace(/(\d)\s*[ºo°]\/o/g, '$1%');
}

function parseNumber(raw: string): number {
  return Number(raw.replace(',', '.'));
}

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  for (const match of repairOcrDigits(text.normalize('NFC')).matchAll(TOKEN_PATTERN)) {
    const [, percentFirst, percentLast, word] = match;
    const number = percentFirst ?? percentLast;
    if (number !== undefined) tokens.push({ kind: 'percent', value: parseNumber(number) });
    else if (word) tokens.push({ kind: 'word', text: word.toLocaleLowerCase('tr') });
  }
  return tokens;
}

export function identifyFiber(word: string): FiberKey | null {
  const lowered = word.normalize('NFC').toLocaleLowerCase('tr');
  return SYNONYM_LOOKUP.get(lowered) ?? SYNONYM_LOOKUP.get(word.toLowerCase()) ?? null;
}

type Pairing = 'percent-first' | 'name-first';

function pairTokens(tokens: Token[], pairing: Pairing): Fiber[] {
  const offset = pairing === 'percent-first' ? 1 : -1;
  const fibers: Fiber[] = [];
  tokens.forEach((token, index) => {
    if (token.kind !== 'percent') return;
    const neighbour = tokens[index + offset];
    if (neighbour?.kind !== 'word') return;
    const key = identifyFiber(neighbour.text);
    if (key) fibers.push({ name: neighbour.text, key, percent: token.value });
  });
  return fibers;
}

function sumPercents(fibers: Fiber[]): number {
  return Math.round(fibers.reduce((sum, fiber) => sum + fiber.percent, 0) * 10) / 10;
}

function isWholeHundreds(total: number): boolean {
  if (total <= 0) return false;
  const remainder = total % 100;
  return remainder <= COMPLETE_TOTAL_TOLERANCE || 100 - remainder <= COMPLETE_TOTAL_TOLERANCE;
}

export function parseFibers(text: string): FiberParseResult {
  const tokens = tokenize(text);
  const percentFirst = pairTokens(tokens, 'percent-first');
  const nameFirst = pairTokens(tokens, 'name-first');
  const fibers = nameFirst.length > percentFirst.length ? nameFirst : percentFirst;
  const total = sumPercents(fibers);
  return { fibers, total, isComplete: isWholeHundreds(total) };
}
