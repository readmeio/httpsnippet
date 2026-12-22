import type { ReducedHelperObject } from './reducer.js';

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
 * Split a URL `search` into `name=value` pairs and valueless segments.
 * `url.parse` stores a valueless segment as an empty-string param, and `qs`
 * then writes `name=`. The segment is raw and has to stay as it appeared.
 */
function splitUrlSearch(search: string | null) {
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
}

/**
 * Named params come from `queryString`, then from the URL. The URL wins on a
 * shared key. Valueless URL segments are raw and are written back as-is.
 */
export function buildQuery(
  queryString: readonly QueryParam[] | undefined,
  urlSearch: string | null,
): { queryObj: ReducedHelperObject; rawQuery: string[] } {
  const { named, raw: rawQuery } = splitUrlSearch(urlSearch);

  const queryObj: ReducedHelperObject = (queryString ?? []).reduce(reducer, {});
  if (named) {
    // `URLSearchParams` is used over `node:querystring` because some browser bundlers (like
    // Storybook's) can't resolve `node:querystring`. Both decode `+` as a space, and the reducer
    // collects a repeated key into an array like `querystring.parse` does.
    const urlParams = Array.from(new URLSearchParams(named), ([name, value]) => ({ name, value })).reduce(
      reducer,
      Object.create(null) as ReducedHelperObject,
    );

    for (const [key, value] of Object.entries(urlParams)) {
      queryObj[key] = value;
    }
  }

  return { queryObj, rawQuery };
}

/**
 * A client that rebuilds the query from a params map cannot represent a raw
 * segment. Give it the finished URL and an empty map when one is present.
 *
 * Faraday does not use this. A nil param is the bare key, and Faraday would
 * parse `[]` in the URL as nesting.
 */
export function paramsForClient({ url, fullUrl, queryObj, rawQuery }: ClientQuery): {
  query: ReducedHelperObject;
  url: string;
} {
  if (rawQuery.length) {
    return { url: fullUrl, query: {} };
  }

  return { url, query: queryObj };
}
