import { describe, expect, it } from 'vitest';

import { literalRepresentation } from './helpers.js';

describe('literalRepresentation', () => {
  it.each([
    ['quotes', 'say "hi"', '"say \\"hi\\""'],
    ['line breaks', 'one\ntwo', '"one\\ntwo"'],
    ['backslashes', 'C:\\Users\\new', '"C:\\\\Users\\\\new"'],
    ['a backslash before a quote', '\\"', '"\\\\\\""'],
  ])('should escape %s in strings and keys', (_, value, expected) => {
    expect(literalRepresentation(value, {})).toBe(expected);
    expect(literalRepresentation({ [value]: 1 }, { indent: '' })).toBe(`{ ${expected}: 1 }`);
  });
});
