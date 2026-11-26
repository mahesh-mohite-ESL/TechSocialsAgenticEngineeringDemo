def test_admin_endpoints_reject_customers(client, alice_headers):
    assert client.get("/api/admin/products", headers=alice_headers).status_code == 403


def test_admin_endpoints_require_sign_in(client):
    assert client.get("/api/admin/products").status_code == 401


def test_admin_can_update_stock_and_price(client, admin_headers, product_by_name):
    bulb = product_by_name("Glow Smart Bulb")
    response = client.patch(
        f"/api/admin/products/{bulb.id}",
        json={"stock": 12, "price_paise": 79900},
        headers=admin_headers,
    )
    assert response.status_code == 200
    assert response.json()["stock"] == 12
    assert response.json()["price_paise"] == 79900


def test_admin_rejects_negative_stock(client, admin_headers, product_by_name):
    bulb = product_by_name("Glow Smart Bulb")
    response = client.patch(
        f"/api/admin/products/{bulb.id}", json={"stock": -1}, headers=admin_headers
    )
    assert response.status_code == 422


def test_admin_can_add_product(client, admin_headers):
    response = client.post(
        "/api/admin/products",
        json={"name": "Test Cable", "category": "Accessories", "price_paise": 9900, "stock": 5},
        headers=admin_headers,
    )
    assert response.status_code == 201
    assert response.json()["id"] > 0
