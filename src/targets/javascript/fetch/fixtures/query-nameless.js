const options = {method: 'GET'};

fetch('https://httpbin.org/anything?%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D', options)
  .then(res => res.json())
  .then(res => console.log(res))
  .catch(err => console.error(err));