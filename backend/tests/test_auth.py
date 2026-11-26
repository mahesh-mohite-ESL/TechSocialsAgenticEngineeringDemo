def test_login_with_demo_user_returns_token(client):
    response = client.post(
        "/api/auth/login", json={"email": "alice@voltshop.test", "password": "demo1234"}
    )
    assert response.status_code == 200
    body = response.json()
    assert body["access_token"]
    assert body["user"]["email"] == "alice@voltshop.test"
    assert body["user"]["is_admin"] is False


def test_login_with_wrong_password_is_rejected(client):
    response = client.post(
        "/api/auth/login", json={"email": "alice@voltshop.test", "password": "nope"}
    )
    assert response.status_code == 401


def test_me_requires_sign_in(client):
    assert client.get("/api/auth/me").status_code == 401


def test_me_returns_current_user(client, bob_headers):
    response = client.get("/api/auth/me", headers=bob_headers)
    assert response.status_code == 200
    assert response.json()["name"] == "Bob Buyer"
