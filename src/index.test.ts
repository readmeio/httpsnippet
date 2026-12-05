import type { Request } from './index.js';

import { describe, expect, it } from 'vitest';

import { mimetypes } from './fixtures/mimetypes.js';
import headers from './fixtures/requests/headers.cjs';
import query from './fixtures/requests/query.cjs';
import short from './fixtures/requests/short.cjs';

import { HTTPSnippet } from './index.js';

describe('HTTPSnippet', () => {
  it('should return false if no matching target', () => {
    const snippet = new HTTPSnippet(short.log.entries[0].request as Request);

    // @ts-expect-error intentionally incorrect
    const result = snippet.convert(null);

    expect(result).toStrictEqual([false]);
  });

  describe('repair malformed `postData`', () => {
    it('should repair a HAR with an empty `postData` object', () => {
      const snippet = new HTTPSnippet({
        method: 'POST',
        url: 'https://httpbin.org/anything',
        postData: {},
      } as Request);

      snippet.convert('node');

      const request = snippet.requests[0];
      expect(request.postData).toStrictEqual({
        mimeType: 'application/octet-stream',
      });
    });

    it('should repair a HAR with a `postData` params object missing `mimeType`', () => {
      // @ts-expect-error Testing a malformed HAR case.
      const snippet = new HTTPSnippet({
        method: 'POST',
        url: 'https://httpbin.org/anything',
        postData: {
          params: [],
        },
      } as Request);
      snippet.convert('node');

      const request = snippet.requests[0];
      expect(request.postData).toStrictEqual({
        mimeType: 'application/octet-stream',
        params: [],
      });
    });

    it('should repair a HAR with a `postData` text object missing `mimeType`', () => {
      const snippet = new HTTPSnippet({
        method: 'POST',
        url: 'https://httpbin.org/anything',
        postData: {
          text: '',
        },
      } as Request);
      snippet.convert('node');

      const request = snippet.requests[0];
      expect(request.postData).toStrictEqual({
        mimeType: 'application/octet-stream',
        text: '',
      });
    });
  });

  it('should parse HAR file with multiple entries', () => {
    const snippet = new HTTPSnippet({
      log: {
        version: '1.2',
        creator: {
          name: 'HTTPSnippet',
          version: '1.0.0',
        },
        entries: [
          {
            request: {
              method: 'GET',
              url: 'https://httpbin.org/anything',
            },
          },
          {
            request: {
              method: 'POST',
              url: 'https://httpbin.org/anything',
            },
          },
        ],
      },
    });

    snippet.convert('node');

    expect(snippet).toHaveProperty('requests');
    expect(Array.isArray(snippet.requests)).toBe(true);
    expect(snippet.requests).toHaveLength(2);
  });

  describe('mimetype conversion', () => {
    it.each([
      {
        input: 'multipart/mixed',
        expected: 'multipart/form-data',
      },
      {
        input: 'multipart/related',
        expected: 'multipart/form-data',
      },
      {
        input: 'multipart/alternative',
        expected: 'multipart/form-data',
      },
      {
        input: 'text/json',
        expected: 'application/json',
      },
      {
        input: 'text/x-json',
        expected: 'application/json',
      },
      {
        input: 'application/x-json',
        expected: 'application/json',
      },
      {
        input: 'invalid-json',
        expected: 'text/plain',
      },
    ] as {
      expected: string;
      input: keyof typeof mimetypes;
    }[])('mimetype conversion of $input to $output', ({ input, expected }) => {
      const snippet = new HTTPSnippet(mimetypes[input]);
      snippet.convert('node');

      const request = snippet.requests[0];
      expect(request.postData.mimeType).toStrictEqual(expected);
    });
  });

  it('should set postData.text to empty string when postData.params is undefined in application/x-www-form-urlencoded', () => {
    const snippet = new HTTPSnippet(mimetypes['application/x-www-form-urlencoded']);
    snippet.convert('node');

    const request = snippet.requests[0];
    expect(request.postData.text).toBe('');
  });

  describe('requestExtras', () => {
    describe('uriObj', () => {
      it('should add uriObj', () => {
        const snippet = new HTTPSnippet(query.log.entries[0].request as Request);
        snippet.convert('node');

        const request = snippet.requests[0];

        expect(request.uriObj).toMatchObject({
          auth: null,
          hash: null,
          host: 'httpbin.org',
          hostname: 'httpbin.org',
          href: 'https://httpbin.org/anything?key=value',
          path: '/anything?foo=bar&foo=baz&baz=abc&key=value',
          pathname: '/anything',
          port: null,
          protocol: 'https:',
          query: {
            baz: 'abc',
            key: 'value',
            foo: ['bar', 'baz'],
          },
          search: 'foo=bar&foo=baz&baz=abc&key=value',
          slashes: true,
        });
      });

      it('should fix the `path` property of uriObj to match queryString', () => {
        const snippet = new HTTPSnippet(query.log.entries[0].request as Request);
        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.uriObj.path).toBe('/anything?foo=bar&foo=baz&baz=abc&key=value');
      });
    });

    describe('queryObj', () => {
      it('should add queryObj', () => {
        const snippet = new HTTPSnippet(query.log.entries[0].request as Request);
        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.queryObj).toMatchObject({ baz: 'abc', key: 'value', foo: ['bar', 'baz'] });
      });
    });

    describe('nameless query string entries', () => {
      const encoded = '%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D';

      it('should write a nameless entry to the URL as-is, with no `=`', () => {
        const snippet = new HTTPSnippet(
          {
            method: 'GET',
            url: 'https://httpbin.org/anything',
            queryString: [{ name: '', value: encoded }],
          } as Request,
          { harIsAlreadyEncoded: true },
        );

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.fullUrl).toBe(`https://httpbin.org/anything?${encoded}`);
        expect(request.url).toBe('https://httpbin.org/anything');
        expect(request.queryObj).toStrictEqual({});
        expect(request.rawQuery).toStrictEqual([encoded]);
        expect(request.uriObj).toMatchObject({
          href: 'https://httpbin.org/anything',
          path: `/anything?${encoded}`,
          query: {},
          search: encoded,
        });
      });

      it('should percent-encode a nameless entry if the HAR is not already encoded', () => {
        const snippet = new HTTPSnippet({
          method: 'GET',
          url: 'https://httpbin.org/anything',
          queryString: [{ name: '', value: '{"numbers":[1,2],"flag":null}' }],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.fullUrl).toBe(`https://httpbin.org/anything?${encoded}`);
        expect(request.rawQuery).toStrictEqual([encoded]);
        expect(request.url).toBe('https://httpbin.org/anything');
      });

      it('should join a nameless entry with other query parameters', () => {
        const snippet = new HTTPSnippet({
          method: 'GET',
          url: 'https://httpbin.org/anything?key=value',
          queryString: [
            { name: 'foo', value: 'bar' },
            { name: '', value: '$.a.b[1:1]' },
          ],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.fullUrl).toBe('https://httpbin.org/anything?foo=bar&key=value&%24.a.b%5B1%3A1%5D');
        expect(request.url).toBe('https://httpbin.org/anything');
        expect(request.queryObj).toStrictEqual({ foo: 'bar', key: 'value' });
        expect(request.rawQuery).toStrictEqual(['%24.a.b%5B1%3A1%5D']);
      });

      it('should join a plaintext nameless entry with other query parameters', () => {
        const snippet = new HTTPSnippet({
          method: 'GET',
          url: 'https://httpbin.org/anything?key=value',
          queryString: [
            { name: 'foo', value: 'bar' },
            { name: '', value: 'helloworld' },
          ],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.fullUrl).toBe('https://httpbin.org/anything?foo=bar&key=value&helloworld');
        expect(request.url).toBe('https://httpbin.org/anything');
        expect(request.queryObj).toStrictEqual({ foo: 'bar', key: 'value' });
        expect(request.rawQuery).toStrictEqual(['helloworld']);
      });

      it('should ignore a nameless entry with an empty value', () => {
        const snippet = new HTTPSnippet({
          method: 'GET',
          url: 'https://httpbin.org/anything',
          queryString: [
            { name: 'foo', value: 'bar' },
            { name: '', value: '' },
          ],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.fullUrl).toBe('https://httpbin.org/anything?foo=bar');
        expect(request.url).toBe('https://httpbin.org/anything');
        expect(request.queryObj).toStrictEqual({ foo: 'bar' });
        expect(request.rawQuery).toStrictEqual([]);
      });

      it('should keep repeated named params in queryObj beside a raw segment', () => {
        const snippet = new HTTPSnippet({
          method: 'GET',
          url: 'https://httpbin.org/anything',
          queryString: [
            { name: 'id', value: '1' },
            { name: 'id', value: '2' },
            { name: '', value: '{"a":1}' },
          ],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.queryObj).toStrictEqual({ id: ['1', '2'] });
        expect(request.rawQuery).toStrictEqual(['%7B%22a%22%3A1%7D']);
        expect(request.url).toBe('https://httpbin.org/anything');
        expect(request.fullUrl).toBe('https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D');
      });

      it('should keep one copy when the raw segment is on the URL and in queryString', () => {
        const segment = '%7B%22a%22%3A1%7D';
        const snippet = new HTTPSnippet(
          {
            method: 'GET',
            url: `https://httpbin.org/anything?foo=bar&${segment}`,
            queryString: [
              { name: 'foo', value: 'bar' },
              { name: '', value: segment },
            ],
          } as Request,
          { harIsAlreadyEncoded: true },
        );

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.queryObj).toStrictEqual({ foo: 'bar' });
        expect(request.rawQuery).toStrictEqual([segment]);
        expect(request.fullUrl).toBe(`https://httpbin.org/anything?foo=bar&${segment}`);
      });

      it('should treat a valueless URL segment as a raw segment when queryString does not list it', () => {
        const segment = '%7B%22a%22%3A1%7D';
        const snippet = new HTTPSnippet({
          method: 'GET',
          url: `https://httpbin.org/anything?id=1&${segment}`,
          queryString: [],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.queryObj).toStrictEqual({ id: '1' });
        expect(request.rawQuery).toStrictEqual([segment]);
        expect(request.fullUrl).toBe(`https://httpbin.org/anything?id=1&${segment}`);
      });

      it('should keep a valued param beside a valueless segment of the same name', () => {
        const snippet = new HTTPSnippet({
          method: 'GET',
          url: 'https://httpbin.org/anything?foo=bar&foo',
          queryString: [],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.queryObj).toStrictEqual({ foo: 'bar' });
        expect(request.rawQuery).toStrictEqual(['foo']);
        expect(request.fullUrl).toBe('https://httpbin.org/anything?foo=bar&foo');
      });

      it('should match a raw URL segment whose percent-encoding differs only by hex case', () => {
        const snippet = new HTTPSnippet(
          {
            method: 'GET',
            url: 'https://httpbin.org/anything?%7b%22a%22%3a1%7d',
            queryString: [{ name: '', value: '%7B%22a%22%3A1%7D' }],
          } as Request,
          { harIsAlreadyEncoded: true },
        );

        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.rawQuery).toStrictEqual(['%7B%22a%22%3A1%7D']);
        expect(request.queryObj).toStrictEqual({});
        expect(request.fullUrl).toBe('https://httpbin.org/anything?%7B%22a%22%3A1%7D');
      });
    });

    describe('headersObj', () => {
      it('should add headersObj', () => {
        const snippet = new HTTPSnippet(headers.log.entries[0].request as Request);
        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.headersObj).toMatchObject({
          accept: 'application/json',
          'x-foo': 'Bar',
        });
      });

      it('should add headersObj to source object case insensitive when HTTP/1.0', () => {
        const snippet = new HTTPSnippet({
          ...headers.log.entries[0].request,
          httpVersion: 'HTTP/1.1',
          headers: [
            ...headers.log.entries[0].request.headers,
            {
              name: 'Kong-Admin-Token',
              value: 'Ziltoid The Omniscient',
            },
          ],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];

        expect(request.headersObj).toMatchObject({
          'Kong-Admin-Token': 'Ziltoid The Omniscient',
          accept: 'application/json',
          'x-foo': 'Bar',
        });
      });

      it('should add headersObj to source object lowercased when HTTP/2.x', () => {
        const snippet = new HTTPSnippet({
          ...headers.log.entries[0].request,
          httpVersion: 'HTTP/2',
          headers: [
            ...headers.log.entries[0].request.headers,
            {
              name: 'Kong-Admin-Token',
              value: 'Ziltoid The Omniscient',
            },
          ],
        } as Request);

        snippet.convert('node');

        const request = snippet.requests[0];

        expect(request.headersObj).toMatchObject({
          'kong-admin-token': 'Ziltoid The Omniscient',
          accept: 'application/json',
          'x-foo': 'Bar',
        });
      });
    });

    describe('url', () => {
      it('should modify the original url to strip query string', () => {
        const snippet = new HTTPSnippet(query.log.entries[0].request as Request);
        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.url).toBe('https://httpbin.org/anything');
      });
    });

    describe('fullUrl', () => {
      it('adds fullURL', () => {
        const snippet = new HTTPSnippet(query.log.entries[0].request as Request);
        snippet.convert('node');

        const request = snippet.requests[0];
        expect(request.fullUrl).toBe('https://httpbin.org/anything?foo=bar&foo=baz&baz=abc&key=value');
      });
    });
  });
});
