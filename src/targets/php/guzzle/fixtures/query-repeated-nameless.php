<?php
require_once('vendor/autoload.php');

$client = new \GuzzleHttp\Client();

$response = $client->request('GET', 'https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D');

echo $response->getBody();