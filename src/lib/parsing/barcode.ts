const VALID_LENGTHS = new Set([8, 12, 13]);

export function cleanBarcodeInput(input: string): string {
  return input.replace(/[\s-]/g, '');
}

function computeCheckDigit(payload: string): number {
  const digits = Array.from(payload, Number).reverse();
  const weighted = digits.reduce((sum, digit, index) => sum + digit * (index % 2 === 0 ? 3 : 1), 0);
  return (10 - (weighted % 10)) % 10;
}

export function isValidBarcode(code: string): boolean {
  if (!/^\d+$/.test(code) || !VALID_LENGTHS.has(code.length)) return false;
  const payload = code.slice(0, -1);
  const checkDigit = Number(code.at(-1));
  return computeCheckDigit(payload) === checkDigit;
}

export type BarcodeFormat = 'EAN-8' | 'UPC-A' | 'EAN-13';

export function barcodeFormat(code: string): BarcodeFormat | null {
  if (!isValidBarcode(code)) return null;
  if (code.length === 8) return 'EAN-8';
  if (code.length === 12) return 'UPC-A';
  return 'EAN-13';
}
