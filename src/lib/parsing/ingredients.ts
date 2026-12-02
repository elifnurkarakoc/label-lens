const INGREDIENT_HEADINGS = /^\s*(içindekiler|i̇çindekiler|bileşenler|ingredients|ingrédients|zutaten|ingredienti|ingredientes)\s*[:：-]?\s*/iu;

export function stripIngredientHeading(text: string): string {
  return text.replace(INGREDIENT_HEADINGS, '');
}

export function cleanOcrText(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[|¦]/g, ' ')
    .replace(/-\n(?=\p{Ll})/gu, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function summarizeText(text: string, maxLength: number): string {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLength) return singleLine;
  const cut = singleLine.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > maxLength * 0.6 ? lastSpace : cut.length).replace(/[,;:\s]+$/, '')}…`;
}
