import uuid

def test_add_and_get_bookmark(client, auth_headers):
    unique_url = f"https://example.com/test-article-{uuid.uuid4().hex[:6]}"
    res = client.post("/api/bookmarks", headers=auth_headers, json={
        "article_url": unique_url,
        "title": "Automated Test Article",
        "source": "Test Source",
        "category": "Economy and Finance",
        "description": "Article summary for testing."
    })
    assert res.status_code == 201
    data = res.get_json()
    assert data["success"] is True
    bookmark_id = data["bookmark_id"]

    # Verify in list
    list_res = client.get("/api/bookmarks", headers=auth_headers)
    assert list_res.status_code == 200
    b_list = list_res.get_json()["bookmarks"]
    assert any(b["id"] == bookmark_id for b in b_list)

    # Test duplicate prevention
    dup_res = client.post("/api/bookmarks", headers=auth_headers, json={
        "article_url": unique_url,
        "title": "Automated Test Article",
        "source": "Test Source"
    })
    assert dup_res.status_code == 200
    assert dup_res.get_json().get("already_exists") is True

    # Check bookmark endpoint
    check_res = client.get(f"/api/bookmarks/check?url={unique_url}", headers=auth_headers)
    assert check_res.status_code == 200
    assert check_res.get_json()["is_bookmarked"] is True

    # Delete bookmark
    del_res = client.delete(f"/api/bookmarks/{bookmark_id}", headers=auth_headers)
    assert del_res.status_code == 200
    assert del_res.get_json()["success"] is True

def test_bookmark_unauthorized(client):
    res = client.get("/api/bookmarks")
    assert res.status_code == 401
