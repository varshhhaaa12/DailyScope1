def test_get_quiz_questions(client):
    res = client.get("/api/quiz/questions?limit=5")
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert len(data["questions"]) == 5
    # Verify answers are hidden
    for q in data["questions"]:
        assert "correct_option" not in q
        assert "explanation" not in q
        assert "question" in q
        assert "option_a" in q

def test_submit_quiz_and_grade(client, auth_headers):
    # Question 1: G20 South Africa -> Correct is 'B'
    # Question 2: Aditya-L1 Sun -> Correct is 'B'
    answers = {
        "1": "B",  # Correct
        "2": "C"   # Incorrect
    }
    res = client.post("/api/quiz/submit", headers=auth_headers, json={
        "answers": answers,
        "category": "All"
    })
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    result = data["result"]
    assert result["total_questions"] == 2
    assert result["correct_answers"] == 1
    assert result["incorrect_answers"] == 1
    assert result["percentage"] == 50.0
    assert "breakdown" in result
    assert len(result["breakdown"]) == 2

    # Check that explanation is revealed in results
    assert "explanation" in result["breakdown"][0]

def test_quiz_history(client, auth_headers):
    res = client.get("/api/quiz/history", headers=auth_headers)
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert "history" in data
    assert len(data["history"]) >= 1
