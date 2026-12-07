module.exports = {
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
          httpVersion: 'HTTP/1.1',
          // Repeated named params beside an OpenAPI 3.2 `in: querystring` value. The raw segment has
          // no `name=` part, and the named params stay repeated.
          queryString: [
            {
              name: 'id',
              value: '1',
            },
            {
              name: 'id',
              value: '2',
            },
            {
              name: '',
              value: '{"a":1}',
            },
          ],
        },
        response: {
          status: 200,
          statusText: 'OK',
          httpVersion: 'HTTP/1.1',
          headers: [
            {
              name: 'Content-Type',
              value: 'application/json',
            },
          ],
          content: {
            size: -1,
            mimeType: 'application/json',
            text: JSON.stringify({
              args: {
                id: ['1', '2'],
                '{"a":1}': [''],
              },
              data: '',
              files: {},
              form: {},
              headers: {},
              json: null,
              method: 'GET',
              url: 'https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D',
            }),
          },
          headersSize: -1,
          bodySize: -1,
        },
      },
    ],
  },
};
