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
          // An OpenAPI 3.2 `in: querystring` parameter serialized as `application/json`: the whole
          // query string is the value, with no `name=` part.
          queryString: [
            {
              name: '',
              value: '%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D',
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
                '{"numbers":[1,2],"flag":null}': [''],
              },
              data: '',
              files: {},
              form: {},
              headers: {},
              json: null,
              method: 'GET',
              url: 'https://httpbin.org/anything?%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D',
            }),
          },
          headersSize: -1,
          bodySize: -1,
        },
      },
    ],
  },
};
