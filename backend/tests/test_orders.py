"""Order history (FR-09) and order detail (FR-10).

The frontend criteria (FR-09 AC3/AC4, FR-10 AC3/AC4) are covered by Vitest next to the pages.
"""


def _place_order(client, headers, product_by_name) -> dict:
    product = product_by_name("Breeze True Wireless Earbuds")
    added = client.post(
        "/api/cart/items", json={"product_id": product.id, "quantity": 1}, headers=headers
    )
    assert added.status_code == 200
    response = client.post("/api/checkout", json={"discount_code": None}, headers=headers)
    assert response.status_code == 201
    return response.json()


# ---- FR-09 AC1: own orders only, newest first, with number/date/status/total/items ----


def test_order_history_lists_my_orders(client, alice_headers):
    response = client.get("/api/orders", headers=alice_headers)
    assert response.status_code == 200
    orders = response.json()
    assert len(orders) == 1
    assert orders[0]["items"][0]["product_name"] == "Breeze True Wireless Earbuds"


def test_order_history_has_number_date_status_total_and_items(client, alice_headers):
    order = client.get("/api/orders", headers=alice_headers).json()[0]
    for field in ("id", "created_at", "status", "total_paise", "items"):
        assert order[field] is not None
    assert isinstance(order["total_paise"], int)


def test_order_history_excludes_other_shoppers_orders(client, alice_headers, bob_headers):
    alice_orders = client.get("/api/orders", headers=alice_headers).json()
    bob_orders = client.get("/api/orders", headers=bob_headers).json()
    assert len(alice_orders) == 1
    assert len(bob_orders) == 1
    assert {o["id"] for o in alice_orders}.isdisjoint({o["id"] for o in bob_orders})


def test_order_history_is_newest_first(client, alice_headers, product_by_name):
    new_order = _place_order(client, alice_headers, product_by_name)
    orders = client.get("/api/orders", headers=alice_headers).json()
    assert len(orders) == 2
    assert orders[0]["id"] == new_order["id"]
    assert orders[0]["created_at"] >= orders[1]["created_at"]


# ---- FR-09 AC2: signed out gives 401 ----


def test_order_history_requires_sign_in(client):
    assert client.get("/api/orders").status_code == 401


# ---- FR-10 AC1: order detail for the owner ----


def test_order_detail_returns_items_and_totals(client, alice_headers):
    order_id = client.get("/api/orders", headers=alice_headers).json()[0]["id"]
    response = client.get(f"/api/orders/{order_id}", headers=alice_headers)
    assert response.status_code == 200
    order = response.json()
    assert order["status"] == "paid"
    assert len(order["items"]) == 2
    assert order["subtotal_paise"] - order["discount_paise"] == order["total_paise"]
    assert sum(i["line_total_paise"] for i in order["items"]) == order["subtotal_paise"]


# ---- FR-10 AC2: 404 for missing or another shopper's order ----


def test_shopper_cannot_open_another_shoppers_order(client, alice_headers, bob_headers):
    alice_order_id = client.get("/api/orders", headers=alice_headers).json()[0]["id"]
    response = client.get(f"/api/orders/{alice_order_id}", headers=bob_headers)
    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


def test_other_shoppers_order_looks_the_same_as_a_missing_one(client, alice_headers, bob_headers):
    alice_order_id = client.get("/api/orders", headers=alice_headers).json()[0]["id"]
    other = client.get(f"/api/orders/{alice_order_id}", headers=bob_headers)
    missing = client.get("/api/orders/999999", headers=bob_headers)
    assert other.status_code == missing.status_code == 404
    assert other.json() == missing.json()


def test_missing_order_returns_404(client, alice_headers):
    response = client.get("/api/orders/999999", headers=alice_headers)
    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


def test_order_detail_requires_sign_in(client, alice_headers):
    order_id = client.get("/api/orders", headers=alice_headers).json()[0]["id"]
    assert client.get(f"/api/orders/{order_id}").status_code == 401


# ---- FR-10 AC4 (API side): checkout returns an id that opens the order detail ----


def test_new_order_from_checkout_can_be_opened(client, alice_headers, product_by_name):
    new_order = _place_order(client, alice_headers, product_by_name)
    response = client.get(f"/api/orders/{new_order['id']}", headers=alice_headers)
    assert response.status_code == 200
    assert response.json()["total_paise"] == new_order["total_paise"]
