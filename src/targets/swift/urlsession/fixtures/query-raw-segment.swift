import Foundation

let url = URL(string: "https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D")!
var request = URLRequest(url: url)
request.httpMethod = "GET"
request.timeoutInterval = 10

let (data, _) = try await URLSession.shared.data(for: request)
print(String(decoding: data, as: UTF8.self))