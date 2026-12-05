HttpResponse<String> response = Unirest.get("https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D")
  .asString();