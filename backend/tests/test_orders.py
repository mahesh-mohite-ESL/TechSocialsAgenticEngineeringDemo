"""Order history (FR-09) and order detail (FR-10)."""


def place_order(client, headers, product):
    client.post("/api/cart/items", json={"product_id": product.id}, headers=headers)
    response = client.post("/api/checkout", json={}, headers=headers)
    assert response.status_code == 201
    return response.json()


def my_order_ids(client, headers) -> list[int]:
    return [order["id"] for order in client.get("/api/orders", headers=headers).json()]


# FR-09 Order history


def test_order_history_lists_my_orders(client, alice_headers):
    response = client.get("/api/orders", headers=alice_headers)
    assert response.status_code == 200
    orders = response.json()
    assert len(orders) == 1
    assert orders[0]["items"][0]["product_name"] == "Breeze True Wireless Earbuds"
    assert {"id", "created_at", "status", "total_paise", "items"} <= orders[0].keys()


def test_shoppers_only_see_their_own_orders(client, alice_headers, bob_headers):
    alice_ids = my_order_ids(client, alice_headers)
    bob_ids = my_order_ids(client, bob_headers)
    assert len(alice_ids) == 1
    assert len(bob_ids) == 1
    assert set(alice_ids).isdisjoint(bob_ids)


def test_order_history_is_newest_first(client, alice_headers, product_by_name):
    new_order = place_order(client, alice_headers, product_by_name("Glow Smart Bulb"))
    ids = my_order_ids(client, alice_headers)
    assert ids[0] == new_order["id"]
    assert len(ids) == 2


def test_order_history_requires_sign_in(client):
    assert client.get("/api/orders").status_code == 401


# FR-10 Order detail


def test_order_detail_returns_items_and_totals(client, alice_headers):
    order_id = my_order_ids(client, alice_headers)[0]
    response = client.get(f"/api/orders/{order_id}", headers=alice_headers)
    assert response.status_code == 200
    order = response.json()
    assert order["status"] == "paid"
    assert len(order["items"]) == 2
    assert order["total_paise"] == order["subtotal_paise"] - order["discount_paise"]


def test_cannot_open_another_shoppers_order(client, alice_headers, bob_headers):
    bobs_order_id = my_order_ids(client, bob_headers)[0]
    response = client.get(f"/api/orders/{bobs_order_id}", headers=alice_headers)
    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


def test_missing_order_looks_the_same_as_someone_elses(client, alice_headers):
    response = client.get("/api/orders/99999", headers=alice_headers)
    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


def test_order_detail_requires_sign_in(client):
    assert client.get("/api/orders/1").status_code == 401
