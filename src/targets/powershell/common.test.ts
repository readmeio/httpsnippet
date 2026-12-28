import type { Request } from '../../index.js';

import { describe, expect, it } from 'vitest';

import { HTTPSnippet } from '../../index.js';

const convert = (request: Partial<Request>) =>
  new HTTPSnippet({
    method: 'POST',
    url: 'https://example.com/',
    cookies: [],
    headers: [],
    queryString: [],
    ...request,
  } as unknown as Request).convert('powershell', 'restmethod')[0];

describe('powershell strings', () => {
  it.each([
    ["it's", "it''s"],
    ['it’s', 'it’’s'],
    ['$5 `now`', '$5 `now`'],
  ])('should escape quotes in the body: %s', (text, expected) => {
    expect(convert({ postData: { mimeType: 'text/plain', text } })).toContain(`-Body '${expected}'`);
  });

  it('should escape quotes in cookies', () => {
    expect(convert({ cookies: [{ name: 'a', value: "it's" }] })).toContain("$cookie.Value = 'it''s'");
  });

  it('should not expand variables in headers', () => {
    expect(convert({ headers: [{ name: 'x-token', value: '$HOME "$(date)"' }] })).toContain(
      '$headers.Add("x-token", "`$HOME `"`$(date)`"")',
    );
  });
});
