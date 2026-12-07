library(httr)

url <- "https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D"

response <- VERB("GET", url, content_type("application/octet-stream"))

content(response, "text")