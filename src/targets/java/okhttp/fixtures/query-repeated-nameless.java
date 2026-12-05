OkHttpClient client = new OkHttpClient();

Request request = new Request.Builder()
  .url("https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D")
  .get()
  .build();

Response response = client.newCall(request).execute();