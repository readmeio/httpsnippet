val client = OkHttpClient()

val request = Request.Builder()
  .url("https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D")
  .get()
  .build()

val response = client.newCall(request).execute()