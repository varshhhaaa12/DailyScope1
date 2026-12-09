from flask import Blueprint, jsonify
from app.db import query_db
from app.utils.auth_helpers import login_required, get_current_user_id

progress_bp = Blueprint("progress", __name__, url_prefix="/api/progress")

@progress_bp.route("/summary", methods=["GET"])
@login_required
def get_progress_summary():
    user_id = get_current_user_id()

    # Quiz metrics
    q_stats = query_db(
        """
        SELECT COUNT(*) as total_quizzes,
               COALESCE(AVG((score / total_questions) * 100), 0) as avg_score,
               COALESCE(MAX((score / total_questions) * 100), 0) as highest_score
        FROM quiz_attempts
        WHERE user_id = %s
        """,
        (user_id,),
        one=True
    )

    # Bookmarks count
    b_count = query_db("SELECT COUNT(*) as count FROM bookmarks WHERE user_id = %s", (user_id,), one=True)
    # Notes count
    n_count = query_db("SELECT COUNT(*) as count FROM notes WHERE user_id = %s", (user_id,), one=True)
    # Completed events
    ev_count = query_db("SELECT COUNT(*) as count FROM calendar_events WHERE user_id = %s AND completed = 1", (user_id,), one=True)

    # Recent attempts
    recent_attempts = query_db(
        """
        SELECT id, score, total_questions, category, completed_at,
               ROUND((score / total_questions) * 100, 1) as percentage
        FROM quiz_attempts
        WHERE user_id = %s
        ORDER BY completed_at DESC
        LIMIT 6
        """,
        (user_id,)
    )

    return jsonify({
        "success": True,
        "metrics": {
            "total_quizzes": q_stats["total_quizzes"] if q_stats else 0,
            "avg_score": round(q_stats["avg_score"], 1) if q_stats else 0.0,
            "highest_score": round(q_stats["highest_score"], 1) if q_stats else 0.0,
            "total_bookmarks": b_count["count"] if b_count else 0,
            "total_notes": n_count["count"] if n_count else 0,
            "completed_events": ev_count["count"] if ev_count else 0
        },
        "recent_attempts": recent_attempts
    }), 200

@progress_bp.route("/chart-data", methods=["GET"])
@login_required
def get_chart_data():
    user_id = get_current_user_id()

    # 1. Score trends: chronological list of quiz attempts
    attempts = query_db(
        """
        SELECT id, category, score, total_questions,
               ROUND((score / total_questions) * 100, 1) as percentage,
               DATE_FORMAT(completed_at, '%b %d') as date_label
        FROM quiz_attempts
        WHERE user_id = %s
        ORDER BY completed_at ASC
        LIMIT 15
        """,
        (user_id,)
    )

    score_trend = {
        "labels": [f"#{a['id']} ({a['date_label']})" for a in attempts],
        "scores": [float(a["percentage"]) for a in attempts],
        "categories": [a["category"] for a in attempts]
    }

    # 2. Category Performance: average percentage per category
    cat_perf = query_db(
        """
        SELECT category,
               ROUND(AVG((score / total_questions) * 100), 1) as avg_score,
               COUNT(*) as attempts_count
        FROM quiz_attempts
        WHERE user_id = %s
        GROUP BY category
        """,
        (user_id,)
    )

    category_data = {
        "labels": [c["category"] for c in cat_perf],
        "avg_scores": [float(c["avg_score"]) for c in cat_perf],
        "counts": [c["attempts_count"] for c in cat_perf]
    }

    # 3. Overall Activity Breakdown
    bookmarks_count = (query_db("SELECT COUNT(*) as c FROM bookmarks WHERE user_id = %s", (user_id,), one=True) or {}).get("c", 0)
    notes_count = (query_db("SELECT COUNT(*) as c FROM notes WHERE user_id = %s", (user_id,), one=True) or {}).get("c", 0)
    quizzes_count = len(attempts)
    events_count = (query_db("SELECT COUNT(*) as c FROM calendar_events WHERE user_id = %s AND completed = 1", (user_id,), one=True) or {}).get("c", 0)

    activity_distribution = {
        "labels": ["Bookmarked Articles", "Study Notes", "Quiz Attempts", "Completed Planner Tasks"],
        "data": [bookmarks_count, notes_count, quizzes_count, events_count]
    }

    return jsonify({
        "success": True,
        "score_trend": score_trend,
        "category_data": category_data,
        "activity_distribution": activity_distribution
    }), 200
