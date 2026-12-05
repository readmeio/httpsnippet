require 'faraday'

conn = Faraday.new(
  url: 'https://httpbin.org',
)

response = conn.get('/anything') do |req|
  req.params['id'] = ["1","2"]
  req.params['{"a":1}'] = nil
end

puts response.status
puts response.body