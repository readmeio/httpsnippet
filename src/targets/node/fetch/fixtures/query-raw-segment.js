const url = 'https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D';
const options = {method: 'GET'};

fetch(url, options)
  .then(res => res.json())
  .then(json => console.log(json))
  .catch(err => console.error(err));