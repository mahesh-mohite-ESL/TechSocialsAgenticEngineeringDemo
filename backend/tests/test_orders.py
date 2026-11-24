"""Order history (FR-09) and order detail (FR-10)."""


def test_order_history_lists_my_orders(client, alice_headers):
    response = client.get("/api/orders", headers=alice_headers)
    assert response.status_code == 200
    orders = response.json()
    assert len(orders) == 1
    assert orders[0]["items"][0]["product_name"] == "Breeze True Wireless Earbuds"


def test_order_detail_returns_items_and_totals(client, alice_headers):
    order_id = client.get("/api/orders", headers=alice_headers).json()[0]["id"]
    response = client.get(f"/api/orders/{order_id}", headers=alice_headers)
    assert response.status_code == 200
    order = response.json()
    assert order["status"] == "paid"
    assert len(order["items"]) == 2
