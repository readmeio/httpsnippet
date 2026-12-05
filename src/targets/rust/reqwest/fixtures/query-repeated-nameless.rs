use reqwest;

#[tokio::main]
pub async fn main() {
    let url = "https://httpbin.org/anything?id=1&id=2&%7B%22a%22%3A1%7D";

    let client = reqwest::Client::new();
    let response = client.get(url)
        .send()
        .await;

    let results = response.unwrap()
        .json::<serde_json::Value>()
        .await
        .unwrap();

    println!("{}", results);
}
