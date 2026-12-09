import uuid

def test_login_success(client):
    res = client.post("/api/auth/login", json={
        "identifier": "demo_aspirant",
        "password": "password123"
    })
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert data["user"]["username"] == "demo_aspirant"
    assert "email" in data["user"]

def test_login_invalid_password(client):
    res = client.post("/api/auth/login", json={
        "identifier": "demo_aspirant",
        "password": "wrongpassword"
    })
    assert res.status_code == 401
    data = res.get_json()
    assert data["success"] is False
    assert "Invalid" in data["error"]

def test_login_nonexistent_user(client):
    res = client.post("/api/auth/login", json={
        "identifier": "nonexistent_aspirant_user_123",
        "password": "somepassword"
    })
    assert res.status_code == 401
    data = res.get_json()
    assert data["success"] is False

def test_registration_success(client):
    unique = str(uuid.uuid4())[:8]
    username = f"user_{unique}"
    email = f"{username}@example.com"

    res = client.post("/api/auth/register", json={
        "username": username,
        "email": email,
        "password": "securepass123",
        "full_name": "Test Aspirant"
    })
    assert res.status_code == 201
    data = res.get_json()
    assert data["success"] is True
    assert data["user"]["username"] == username
    assert data["user"]["email"] == email

def test_duplicate_registration(client):
    # Attempt to register with demo_aspirant username
    res = client.post("/api/auth/register", json={
        "username": "demo_aspirant",
        "email": "different_email@example.com",
        "password": "password123",
        "full_name": "Duplicate User"
    })
    assert res.status_code == 409
    data = res.get_json()
    assert data["success"] is False
    assert "already taken" in data["error"]

def test_protected_route_without_auth(client):
    res = client.get("/api/auth/me")
    assert res.status_code == 401
    data = res.get_json()
    assert data["success"] is False

def test_protected_route_with_auth(client, auth_headers):
    res = client.get("/api/auth/me", headers=auth_headers)
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert data["user"]["username"] == "demo_aspirant"
