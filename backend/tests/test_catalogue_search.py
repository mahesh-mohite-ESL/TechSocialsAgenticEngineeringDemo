"""FR-01 keyword search, FR-02 category filter, FR-03 sort."""

import pytest


def names(response) -> list[str]:
    assert response.status_code == 200
    return [product["name"] for product in response.json()]


# FR-01 Keyword search


@pytest.mark.parametrize("term", ["wireless", "WIRELESS", "WiReLeSs"])
def test_search_matches_name_or_description_ignoring_case(client, term):
    results = names(client.get("/api/products", params={"q": term}))
    assert len(results) == 6
    assert "Aurora Wireless Headphones" in results  # match in the name
    assert "Echo Studio Soundbar" in results  # match in the description only


def test_search_ignores_surrounding_spaces(client):
    assert len(names(client.get("/api/products", params={"q": "  wireless  "}))) == 6


@pytest.mark.parametrize("params", [{}, {"q": ""}, {"q": "   "}])
def test_empty_search_returns_all_products(client, params):
    assert len(names(client.get("/api/products", params=params))) == 60


def test_search_treats_wildcards_as_text(client):
    assert names(client.get("/api/products", params={"q": "%"})) == []
    assert names(client.get("/api/products", params={"q": "_"})) == []


# FR-02 Category filter


def test_category_filter_returns_only_that_category(client):
    response = client.get("/api/products", params={"category": "Audio"})
    assert response.status_code == 200
    assert len(response.json()) == 8
    assert {product["category"] for product in response.json()} == {"Audio"}


def test_unknown_category_returns_empty_list(client):
    assert names(client.get("/api/products", params={"category": "Furniture"})) == []


def test_category_and_keyword_combine(client):
    results = names(client.get("/api/products", params={"q": "wireless", "category": "Audio"}))
    assert sorted(results) == [
        "Aurora Wireless Headphones",
        "Breeze True Wireless Earbuds",
        "Echo Studio Soundbar",
    ]


# FR-03 Sort


def test_default_sort_is_name_a_to_z(client):
    results = names(client.get("/api/products"))
    assert results == sorted(results)


def test_sort_by_price_low_to_high(client):
    products = client.get("/api/products", params={"sort": "price_asc"}).json()
    assert products[0]["name"] == "Shield Tempered Glass Protector"
    assert products[0]["price_paise"] == 49900
    keys = [(p["price_paise"], p["name"]) for p in products]
    assert keys == sorted(keys)


def test_sort_by_price_high_to_low(client):
    products = client.get("/api/products", params={"sort": "price_desc"}).json()
    assert products[0]["name"] == "Forge 17 Gaming Laptop"
    keys = [(-p["price_paise"], p["name"]) for p in products]
    assert keys == sorted(keys)


def test_sort_works_with_search_and_category(client):
    products = client.get(
        "/api/products", params={"q": "wireless", "category": "Audio", "sort": "price_desc"}
    ).json()
    assert [p["name"] for p in products] == [
        "Echo Studio Soundbar",
        "Aurora Wireless Headphones",
        "Breeze True Wireless Earbuds",
    ]


def test_unknown_sort_is_rejected(client):
    assert client.get("/api/products", params={"sort": "popularity"}).status_code == 422
