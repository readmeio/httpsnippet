using RestSharp;


var options = new RestClientOptions("https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D");
var client = new RestClient(options);
var request = new RestRequest("");
var response = await client.GetAsync(request);

Console.WriteLine("{0}", response.Content);
