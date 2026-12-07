require 'faraday'

conn = Faraday.new(
  url: 'https://httpbin.org',
)

response = conn.get('/anything') do |req|
  req.params['{"numbers":[1,2],"flag":null}'] = nil
end

puts response.status
puts response.body