const settings = {
  async: true,
  crossDomain: true,
  url: 'https://httpbin.org/anything?%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D',
  method: 'GET',
  headers: {}
};

$.ajax(settings).done(res => {
  console.log(res);
});