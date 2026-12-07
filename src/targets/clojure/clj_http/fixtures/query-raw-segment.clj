(require '[clj-http.client :as client])

(client/get "https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D")