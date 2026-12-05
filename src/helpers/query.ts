import type { ReducedHelperObject } from './reducer.js';

import { parse as parseQuery } from 'node:querystring';

import { reducer } from './reducer.js';

export interface ClientQuery {
  fullUrl: string;
  queryObj: ReducedHelperObject;
  rawQuery: string[];
  url: string;
}

interface QueryParam {
  name: string;
  value: string;
}

/**
 * Percent-encode a string per RFC 3986, matching how `qs` encodes query values.
 */
const encodeRFC3986 = (value: string) =>
  encodeURIComponent(value).replace(/[!'()*]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);

/**
 * True when two wire-format segments are the same value. Hex digits may differ
 * in case (`%7B` and `%7b`). A `+` is not a space here: raw segments keep the
 * bytes from the URL.
 */
const sameEncodedSegment = (left: string, right: string) => {
  if (left === right) {
    return true;
  }

  try {
    return decodeURIComponent(left) === decodeURIComponent(right);
  } catch {
    return false;
  }
};

/**
 * Split a URL `search` into `name=value` pairs and valueless segments.
 * `url.parse` stores a valueless segment as an empty-string param, and `qs`
 * then writes `name=`. The segment is raw and has to stay as it appeared.
 */
const splitUrlSearch = (search: string | null) => {
  const query = search?.startsWith('?') ? search.slice(1) : (search ?? '');
  const named: string[] = [];
  const raw: string[] = [];

  // `filter(Boolean)` drops the empty piece from a leading, trailing, or doubled `&`.
  for (const segment of query.split('&').filter(Boolean)) {
    if (segment.includes('=')) {
      named.push(segment);
    } else {
      raw.push(segment);
    }
  }

  return { named: named.join('&'), raw };
};

/**
 * Named params come from `queryString`, then from the URL. The URL wins on a
 * shared key.
 *
 * A nameless `queryString` entry and a valueless URL segment are the same raw
 * segment. A HAR lists it in both places; the URL copy is not added again.
 */
export const buildQuery = (
  queryString: readonly QueryParam[] | undefined,
  urlSearch: string | null,
  harIsAlreadyEncoded: boolean,
): { queryObj: ReducedHelperObject; rawQuery: string[] } => {
  const rawQuery: string[] = [];
  const namedParams: QueryParam[] = [];

  queryString?.forEach(param => {
    if (param.name !== '') {
      namedParams.push(param);
      return;
    }

    if (param.value) {
      rawQuery.push(harIsAlreadyEncoded ? param.value : encodeRFC3986(param.value));
    }
  });

  const { named, raw: urlRaw } = splitUrlSearch(urlSearch);
  for (const segment of urlRaw) {
    const alreadyListed = rawQuery.some(existing => sameEncodedSegment(existing, segment));
    if (!alreadyListed) {
      rawQuery.push(segment);
    }
  }

  const queryObj: ReducedHelperObject = namedParams.reduce(reducer, {});
  if (named) {
    for (const [key, value] of Object.entries(parseQuery(named))) {
      if (value !== undefined) {
        queryObj[key] = value;
      }
    }
  }

  return { queryObj, rawQuery };
};

/**
 * A client that rebuilds the query from a params map cannot represent a raw
 * segment. Give it the finished URL and an empty map when one is present.
 *
 * Faraday does not use this. A nil param is the bare key, and Faraday would
 * parse `[]` in the URL as nesting.
 */
export const paramsForClient = ({
  url,
  fullUrl,
  queryObj,
  rawQuery,
}: ClientQuery): {
  query: ReducedHelperObject;
  url: string;
} => {
  if (rawQuery.length) {
    return { url: fullUrl, query: {} };
  }

  return { url, query: queryObj };
};
