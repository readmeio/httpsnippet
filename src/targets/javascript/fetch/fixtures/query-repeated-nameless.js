const options = {method: 'GET'};

fetch('https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D', options)
  .then(res => res.json())
  .then(res => console.log(res))
  .catch(err => console.error(err));