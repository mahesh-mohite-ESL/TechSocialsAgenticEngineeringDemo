def test_list_products_returns_whole_catalogue_sorted_by_name(client):
    response = client.get("/api/products")
    assert response.status_code == 200
    names = [product["name"] for product in response.json()]
    assert len(names) == 60
    assert names == sorted(names)


def test_get_product_by_id(client, product_by_name):
    headphones = product_by_name("Aurora Wireless Headphones")
    response = client.get(f"/api/products/{headphones.id}")
    assert response.status_code == 200
    assert response.json()["price_paise"] == 799900


def test_unknown_product_returns_404(client):
    assert client.get("/api/products/99999").status_code == 404


def test_categories_are_unique_and_sorted(client):
    response = client.get("/api/categories")
    assert response.json() == [
        "Accessories",
        "Audio",
        "Cameras",
        "Gaming",
        "Laptops",
        "Phones",
        "Smart Home",
        "Wearables",
    ]
