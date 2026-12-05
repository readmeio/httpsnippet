library(httr)

url <- "https://httpbin.org/anything?%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D"

response <- VERB("GET", url, content_type("application/octet-stream"))

content(response, "text")