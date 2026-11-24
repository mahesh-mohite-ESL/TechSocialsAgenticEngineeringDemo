def test_checkout_requires_sign_in(client):
    assert client.post("/api/checkout", json={}).status_code == 401


def test_checkout_with_empty_cart_is_rejected(client, alice_headers):
    response = client.post("/api/checkout", json={}, headers=alice_headers)
    assert response.status_code == 400
    assert response.json()["detail"] == "Your cart is empty"


def test_checkout_creates_paid_order_and_empties_cart(client, alice_headers, product_by_name):
    speaker = product_by_name("Beacon Smart Speaker")
    client.post("/api/cart/items", json={"product_id": speaker.id}, headers=alice_headers)

    response = client.post("/api/checkout", json={}, headers=alice_headers)

    assert response.status_code == 201
    order = response.json()
    assert order["status"] == "paid"
    assert order["total_paise"] == speaker.price_paise
    assert order["items"][0]["product_name"] == "Beacon Smart Speaker"
    assert client.get("/api/cart", headers=alice_headers).json()["items"] == []
