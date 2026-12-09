import os
import pytest
from app import create_app
from app.db import execute_db, query_db

@pytest.fixture(scope="session")
def app():
    os.environ["FLASK_ENV"] = "testing"
    app = create_app()
    app.config["TESTING"] = True
    yield app

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def auth_headers(client):
    """Logs in as demo_aspirant and returns headers/session for authenticated requests."""
    res = client.post("/api/auth/login", json={
        "identifier": "demo_aspirant",
        "password": "password123"
    })
    assert res.status_code == 200
    user_id = res.get_json()["user"]["id"]
    return {"Authorization": f"Bearer {user_id}"}
