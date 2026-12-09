def test_get_headlines_default(client):
    res = client.get("/api/news/headlines")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert "articles" in data
    assert len(data["articles"]) > 0

def test_get_headlines_by_category(client):
    res = client.get("/api/news/headlines?category=Science%20and%20Technology")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    for art in data["articles"]:
        assert art["category"] == "Science and Technology"

def test_search_news(client):
    res = client.get("/api/news/search?q=ISRO")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert len(data["articles"]) >= 1
    assert any("ISRO" in a["title"] or "ISRO" in a["description"] for a in data["articles"])

def test_search_news_empty_query(client):
    res = client.get("/api/news/search?q=nonexistent_xyz_keyword_9999")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert len(data["articles"]) == 0

def test_news_categories(client):
    res = client.get("/api/news/categories")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert len(data["categories"]) >= 8

def test_news_status(client):
    res = client.get("/api/news/status")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert "mode" in data
    assert "api_configured" in data
