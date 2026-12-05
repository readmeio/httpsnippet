HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D"))
    .method("GET", HttpRequest.BodyPublishers.noBody())
    .build();
HttpResponse<String> response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.body());