<?php

$request = new HttpRequest();
$request->setUrl('https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D');
$request->setMethod(HTTP_METH_GET);

try {
  $response = $request->send();

  echo $response->getBody();
} catch (HttpException $ex) {
  echo $ex;
}