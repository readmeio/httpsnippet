val client = OkHttpClient()

val request = Request.Builder()
  .url("https://httpbin.org/anything?%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D")
  .get()
  .build()

val response = client.newCall(request).execute()