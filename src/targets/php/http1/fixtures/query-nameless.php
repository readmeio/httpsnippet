<?php

$request = new HttpRequest();
$request->setUrl('https://httpbin.org/anything?%7B%22numbers%22%3A%5B1%2C2%5D%2C%22flag%22%3Anull%7D');
$request->setMethod(HTTP_METH_GET);

try {
  $response = $request->send();

  echo $response->getBody();
} catch (HttpException $ex) {
  echo $ex;
}