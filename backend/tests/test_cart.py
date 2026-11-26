"""FR-06 cart quantities and totals, FR-07 quantity limits, FR-08 discount code WELCOME10."""


def add(client, headers, product, quantity=1):
    return client.post(
        "/api/cart/items", json={"product_id": product.id, "quantity": quantity}, headers=headers
    )


def cart(client, headers, code=None):
    params = {"code": code} if code is not None else {}
    return client.get("/api/cart", params=params, headers=headers)


def quantity_of(response, product) -> int:
    lines = [line for line in response.json()["items"] if line["product_id"] == product.id]
    return lines[0]["quantity"] if lines else 0


# FR-06 Cart quantities and totals


def test_adding_a_product_already_in_the_cart_increases_its_quantity(
    client, alice_headers, product_by_name
):
    headphones = product_by_name("Aurora Wireless Headphones")
    add(client, alice_headers, headphones, 1)
    response = add(client, alice_headers, headphones, 2)
    assert response.status_code == 200
    assert quantity_of(response, headphones) == 3


def test_line_total_is_unit_price_times_quantity(client, alice_headers, product_by_name):
    cable = product_by_name("Link USB-C Cable 2 m")
    response = add(client, alice_headers, cable, 3)
    line = response.json()["items"][0]
    assert line["unit_price_paise"] == 69900
    assert line["line_total_paise"] == 3 * 69900


def test_subtotal_is_sum_of_line_totals_and_total_subtracts_discount(
    client, alice_headers, product_by_name
):
    add(client, alice_headers, product_by_name("Aurora Wireless Headphones"), 1)
    add(client, alice_headers, product_by_name("Link USB-C Cable 2 m"), 2)
    body = cart(client, alice_headers).json()
    assert body["subtotal_paise"] == sum(line["line_total_paise"] for line in body["items"])
    assert body["total_paise"] == body["subtotal_paise"] - body["discount_paise"]


def test_prices_come_from_the_catalogue_not_the_request(client, alice_headers, product_by_name):
    speaker = product_by_name("Beacon Smart Speaker")
    response = client.post(
        "/api/cart/items",
        json={"product_id": speaker.id, "quantity": 1, "unit_price_paise": 1},
        headers=alice_headers,
    )
    assert response.json()["items"][0]["unit_price_paise"] == speaker.price_paise


# FR-07 Quantity limits


def test_adding_more_than_stock_is_rejected(client, alice_headers, product_by_name):
    speaker = product_by_name("Cadence Bluetooth Speaker")  # 3 in stock
    response = add(client, alice_headers, speaker, 4)
    assert response.status_code == 400
    assert response.json()["detail"] == "Only 3 left in stock"
    assert quantity_of(cart(client, alice_headers), speaker) == 0


def test_combined_quantity_is_checked_against_stock(client, alice_headers, product_by_name):
    speaker = product_by_name("Cadence Bluetooth Speaker")
    assert add(client, alice_headers, speaker, 2).status_code == 200
    response = add(client, alice_headers, speaker, 2)
    assert response.status_code == 400
    assert response.json()["detail"] == "Only 3 left in stock"
    assert quantity_of(cart(client, alice_headers), speaker) == 2


def test_setting_quantity_above_stock_is_rejected(client, alice_headers, product_by_name):
    speaker = product_by_name("Cadence Bluetooth Speaker")
    add(client, alice_headers, speaker, 1)
    response = client.patch(
        f"/api/cart/items/{speaker.id}", json={"quantity": 5}, headers=alice_headers
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Only 3 left in stock"
    assert quantity_of(cart(client, alice_headers), speaker) == 1


def test_setting_quantity_up_to_stock_is_allowed(client, alice_headers, product_by_name):
    speaker = product_by_name("Cadence Bluetooth Speaker")
    add(client, alice_headers, speaker, 1)
    response = client.patch(
        f"/api/cart/items/{speaker.id}", json={"quantity": 3}, headers=alice_headers
    )
    assert response.status_code == 200
    assert quantity_of(response, speaker) == 3


def test_quantity_below_one_is_rejected_when_adding(client, alice_headers, product_by_name):
    speaker = product_by_name("Beacon Smart Speaker")
    for bad in (0, -2):
        response = add(client, alice_headers, speaker, bad)
        assert response.status_code == 400
        assert response.json()["detail"] == "Quantity must be at least 1"
    assert quantity_of(cart(client, alice_headers), speaker) == 0


def test_quantity_below_one_is_rejected_when_updating(client, alice_headers, product_by_name):
    speaker = product_by_name("Beacon Smart Speaker")
    add(client, alice_headers, speaker, 2)
    response = client.patch(
        f"/api/cart/items/{speaker.id}", json={"quantity": 0}, headers=alice_headers
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Quantity must be at least 1"
    assert quantity_of(cart(client, alice_headers), speaker) == 2


def test_out_of_stock_product_cannot_be_added(client, alice_headers, product_by_name):
    neckband = product_by_name("Pulse Sports Neckband")  # 0 in stock
    response = add(client, alice_headers, neckband, 1)
    assert response.status_code == 400
    assert response.json()["detail"] == "This product is out of stock"


# FR-08 Discount code WELCOME10


def fill_example_cart(client, headers, product_by_name):
    add(client, headers, product_by_name("Aurora Wireless Headphones"), 1)
    add(client, headers, product_by_name("Link USB-C Cable 2 m"), 2)


def test_welcome10_takes_ten_percent_off_the_subtotal(client, alice_headers, product_by_name):
    fill_example_cart(client, alice_headers, product_by_name)
    body = cart(client, alice_headers, "WELCOME10").json()
    assert body["subtotal_paise"] == 939700
    assert body["discount_paise"] == 93970
    assert body["total_paise"] == 845730
    assert body["discount_code"] == "WELCOME10"


def test_code_ignores_case_and_surrounding_spaces(client, alice_headers, product_by_name):
    fill_example_cart(client, alice_headers, product_by_name)
    assert cart(client, alice_headers, "  welcome10 ").json()["discount_paise"] == 93970


def test_unknown_code_is_rejected(client, alice_headers, product_by_name):
    fill_example_cart(client, alice_headers, product_by_name)
    response = cart(client, alice_headers, "SAVE50")
    assert response.status_code == 400
    assert response.json()["detail"] == "That discount code isn't valid"


def test_no_code_means_no_discount(client, alice_headers, product_by_name):
    fill_example_cart(client, alice_headers, product_by_name)
    body = cart(client, alice_headers).json()
    assert body["discount_paise"] == 0
    assert body["total_paise"] == body["subtotal_paise"]


def test_checkout_records_the_same_discount(client, alice_headers, product_by_name):
    fill_example_cart(client, alice_headers, product_by_name)
    order = client.post(
        "/api/checkout", json={"discount_code": "WELCOME10"}, headers=alice_headers
    ).json()
    assert order["subtotal_paise"] == 939700
    assert order["discount_paise"] == 93970
    assert order["total_paise"] == 845730
    assert order["discount_code"] == "WELCOME10"
