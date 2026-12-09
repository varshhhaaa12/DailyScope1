def test_create_and_read_note(client, auth_headers):
    res = client.post("/api/notes", headers=auth_headers, json={
        "title": "Test Rich-Text Study Note",
        "content": "<h2>Summary Heading</h2><p>This is a <strong>bold</strong> test note.</p><script>alert('xss')</script>",
        "category": "Environment",
        "note_date": "2026-10-27"
    })
    assert res.status_code == 201
    data = res.get_json()
    assert data["success"] is True
    note = data["note"]
    note_id = note["id"]
    assert note["title"] == "Test Rich-Text Study Note"
    # Ensure script tag was sanitized out
    assert "<script>" not in note["content"]
    assert "<strong>bold</strong>" in note["content"]

    # Read single note
    get_res = client.get(f"/api/notes/{note_id}", headers=auth_headers)
    assert get_res.status_code == 200
    assert get_res.get_json()["note"]["id"] == note_id

    # Update note
    up_res = client.put(f"/api/notes/{note_id}", headers=auth_headers, json={
        "title": "Updated Title for Note",
        "content": "<p>Updated content.</p>",
        "category": "Environment"
    })
    assert up_res.status_code == 200
    assert up_res.get_json()["note"]["title"] == "Updated Title for Note"

    # Search notes
    search_res = client.get("/api/notes?q=Updated", headers=auth_headers)
    assert search_res.status_code == 200
    assert len(search_res.get_json()["notes"]) >= 1

    # Delete note
    del_res = client.delete(f"/api/notes/{note_id}", headers=auth_headers)
    assert del_res.status_code == 200

    # Ensure deleted
    verify_res = client.get(f"/api/notes/{note_id}", headers=auth_headers)
    assert verify_res.status_code == 404

def test_note_unauthorized(client):
    res = client.get("/api/notes")
    assert res.status_code == 401
