require 'uri'
require 'net/http'

url = URI("https://httpbin.org/anything?%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Get.new(url)

response = http.request(request)
puts response.read_body