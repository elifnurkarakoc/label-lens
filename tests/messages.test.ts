import { describe, expect, it } from 'vitest';
import tr from '@messages/tr.json';
import en from '@messages/en.json';

type MessageTree = { [key: string]: string | MessageTree };

function flattenKeys(tree: MessageTree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [path] : flattenKeys(value, path);
  });
}

function emptyValues(tree: MessageTree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') return value.trim() ? [] : [path];
    return emptyValues(value, path);
  });
}

describe('message catalogues', () => {
  it('have exactly the same keys in Turkish and English', () => {
    expect(flattenKeys(tr).sort()).toEqual(flattenKeys(en).sort());
  });

  it('have no empty translations', () => {
    expect(emptyValues(tr)).toEqual([]);
    expect(emptyValues(en)).toEqual([]);
  });

  it('never use the words safe, harmful or healthy in the interface', () => {
    const forbidden = /\b(güvenli|zararlı|sağlıklı|safe|harmful|healthy)\b/iu;
    const offending = [...flattenKeys(tr).map((key) => ({ key, catalogue: tr })), ...flattenKeys(en).map((key) => ({ key, catalogue: en }))]
      .map(({ key, catalogue }) => key.split('.').reduce<MessageTree | string>((node, part) => (node as MessageTree)[part] as MessageTree | string, catalogue))
      .filter((value) => typeof value === 'string' && forbidden.test(value));
    expect(offending).toEqual([]);
  });
});
