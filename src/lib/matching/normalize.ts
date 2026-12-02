export type NormalizedText = {
  value: string;
  sourceStart: number[];
  sourceEnd: number[];
};

export type CaseFolding = 'turkish' | 'english' | 'flexible';

const WORD_CHARACTER = /[\p{L}\p{N}\p{M}]/u;

const FLEXIBLE_FOLDS: Record<string, string> = {
  ş: 's',
  ğ: 'g',
  ü: 'u',
  ö: 'o',
  ç: 'c',
  ı: 'i',
  â: 'a',
  î: 'i',
  û: 'u',
};

function lowerTurkish(character: string): string {
  return character.toLocaleLowerCase('tr');
}

function lowerEnglish(character: string): string {
  return character.toLowerCase();
}

function foldFlexible(character: string): string {
  const lowered = character.toLocaleLowerCase('tr');
  return Array.from(lowered.normalize('NFD'))
    .filter((part) => !/\p{M}/u.test(part))
    .map((part) => FLEXIBLE_FOLDS[part] ?? part)
    .join('');
}

const foldersByMode: Record<CaseFolding, (character: string) => string> = {
  turkish: lowerTurkish,
  english: lowerEnglish,
  flexible: foldFlexible,
};

export function toDisplayForm(text: string): string {
  return text.normalize('NFC');
}

export function normalizeText(text: string, folding: CaseFolding): NormalizedText {
  const source = toDisplayForm(text);
  const fold = foldersByMode[folding];
  let value = '';
  const sourceStart: number[] = [];
  const sourceEnd: number[] = [];
  let pendingSeparator = false;

  for (let index = 0; index < source.length; ) {
    const character = String.fromCodePoint(source.codePointAt(index) ?? 0);
    const nextIndex = index + character.length;

    if (WORD_CHARACTER.test(character)) {
      if (pendingSeparator && value.length > 0) {
        value += ' ';
        sourceStart.push(index);
        sourceEnd.push(index);
      }
      pendingSeparator = false;
      const folded = fold(character);
      for (let unit = 0; unit < folded.length; unit++) {
        value += folded[unit];
        sourceStart.push(index);
        sourceEnd.push(nextIndex);
      }
    } else {
      pendingSeparator = true;
    }
    index = nextIndex;
  }

  return { value, sourceStart, sourceEnd };
}

export function normalizeTerm(term: string, folding: CaseFolding): string {
  return normalizeText(term, folding).value;
}

export function foldingsFor(flexible: boolean): CaseFolding[] {
  return flexible ? ['turkish', 'english', 'flexible'] : ['turkish', 'english'];
}
