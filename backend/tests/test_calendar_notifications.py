def test_calendar_events_crud(client, auth_headers):
    # 1. Create event
    res = client.post("/api/calendar/events", headers=auth_headers, json={
        "title": "Automated Study Session",
        "description": "Revise test concepts",
        "event_date": "2026-10-30"
    })
    assert res.status_code == 201
    data = res.get_json()
    assert data["success"] is True
    event_id = data["event"]["id"]
    assert data["event"]["title"] == "Automated Study Session"

    # 2. Toggle completion
    toggle_res = client.patch(f"/api/calendar/events/{event_id}/toggle", headers=auth_headers)
    assert toggle_res.status_code == 200
    assert toggle_res.get_json()["completed"] is True

    # 3. Update event
    update_res = client.put(f"/api/calendar/events/{event_id}", headers=auth_headers, json={
        "title": "Updated Study Session Title",
        "description": "New description",
        "event_date": "2026-10-31",
        "completed": True
    })
    assert update_res.status_code == 200
    assert update_res.get_json()["event"]["title"] == "Updated Study Session Title"

    # 4. List events
    list_res = client.get("/api/calendar/events?year=2026&month=10", headers=auth_headers)
    assert list_res.status_code == 200
    events = list_res.get_json()["events"]
    assert any(e["id"] == event_id for e in events)

    # 5. Delete event
    del_res = client.delete(f"/api/calendar/events/{event_id}", headers=auth_headers)
    assert del_res.status_code == 200
    assert del_res.get_json()["success"] is True

def test_notifications_flow(client, auth_headers):
    # 1. Get notifications
    res = client.get("/api/notifications", headers=auth_headers)
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert "notifications" in data
    assert "unread_count" in data

    if len(data["notifications"]) > 0:
        first_notif = data["notifications"][0]
        notif_id = first_notif["id"]

        # Mark single as read
        read_res = client.put(f"/api/notifications/{notif_id}/read", headers=auth_headers)
        assert read_res.status_code == 200

    # Mark all read
    all_res = client.put("/api/notifications/mark-all-read", headers=auth_headers)
    assert all_res.status_code == 200
    assert all_res.get_json()["success"] is True

def test_progress_and_dashboard(client, auth_headers):
    # Test dashboard stats
    d_res = client.get("/api/dashboard/stats", headers=auth_headers)
    assert d_res.status_code == 200
    d_data = d_res.get_json()
    assert d_data["success"] is True
    assert "stats" in d_data
    assert "total_bookmarks" in d_data["stats"]
    assert "total_notes" in d_data["stats"]

    # Test progress summary
    p_res = client.get("/api/progress/summary", headers=auth_headers)
    assert p_res.status_code == 200
    p_data = p_res.get_json()
    assert p_data["success"] is True
    assert "metrics" in p_data

    # Test chart data
    c_res = client.get("/api/progress/chart-data", headers=auth_headers)
    assert c_res.status_code == 200
    c_data = c_res.get_json()
    assert c_data["success"] is True
    assert "score_trend" in c_data
    assert "category_data" in c_data
    assert "activity_distribution" in c_data
