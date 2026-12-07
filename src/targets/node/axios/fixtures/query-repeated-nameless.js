import axios from 'axios';

const options = {method: 'GET', url: 'https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D'};

axios
  .request(options)
  .then(res => console.log(res.data))
  .catch(err => console.error(err));