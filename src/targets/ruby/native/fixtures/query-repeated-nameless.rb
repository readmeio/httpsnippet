require 'uri'
require 'net/http'

url = URI("https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Get.new(url)

response = http.request(request)
puts response.read_body