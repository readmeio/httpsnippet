import type { Request } from '../../../index.js';

import { runCustomFixtures } from '../../../fixtures/runCustomFixtures.js';

runCustomFixtures({
  targetId: 'r',
  clientId: 'httr',
  tests: [
    {
      it: "should properly concatenate query strings that aren't nested",
      input: {
        method: 'GET',
        url: 'https://httpbin.org/anything',
        httpVersion: 'HTTP/1.1',
        queryString: [
          {
            name: 'perPage',
            value: '100',
          },
          {
            name: 'page',
            value: '1',
          },
        ],
      } as Request,
      options: {},
      expected: 'query-two-params.r',
    },
    {
      it: 'should include a query param that is only present on the URL',
      input: {
        method: 'GET',
        url: 'https://httpbin.org/anything?foo=bar',
        httpVersion: 'HTTP/1.1',
        queryString: [],
      } as Request,
      options: {},
      expected: 'query-url-only.r',
    },
  ],
});
