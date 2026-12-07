const settings = {
  async: true,
  crossDomain: true,
  url: 'https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D',
  method: 'GET',
  headers: {}
};

$.ajax(settings).done(res => {
  console.log(res);
});