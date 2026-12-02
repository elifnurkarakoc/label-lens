import { describe, expect, it } from 'vitest';
import { barcodeFormat, cleanBarcodeInput, isValidBarcode } from '@/lib/parsing/barcode';

describe('isValidBarcode', () => {
  it.each([
    ['3017620422003', 'EAN-13'],
    ['5449000000996', 'EAN-13'],
    ['8690504020011', 'EAN-13'],
    ['96385074', 'EAN-8'],
    ['036000291452', 'UPC-A'],
  ])('accepts %s as %s', (code, format) => {
    expect(isValidBarcode(code)).toBe(true);
    expect(barcodeFormat(code)).toBe(format);
  });

  it.each(['3017620422004', '96385075', '036000291453', '12345', 'abcdefghijklm', '30176204220031', ''])(
    'rejects %s',
    (code) => {
      expect(isValidBarcode(code)).toBe(false);
    },
  );

  it('cleans spaces and dashes from manual input', () => {
    expect(cleanBarcodeInput(' 3017 6204-22003 ')).toBe('3017620422003');
  });
});
