from flask import Blueprint, jsonify
from app.db import query_db
from app.services.news_service import NewsService
from app.utils.auth_helpers import login_required, get_current_user_id

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")

@dashboard_bp.route("/stats", methods=["GET"])
@login_required
def get_stats():
    user_id = get_current_user_id()

    # Bookmarks count
    b_row = query_db("SELECT COUNT(*) as count FROM bookmarks WHERE user_id = %s", (user_id,), one=True)
    total_bookmarks = b_row["count"] if b_row else 0

    # Notes count
    n_row = query_db("SELECT COUNT(*) as count FROM notes WHERE user_id = %s", (user_id,), one=True)
    total_notes = n_row["count"] if n_row else 0

    # Quiz attempts & average score
    q_row = query_db(
        """
        SELECT COUNT(*) as count,
               COALESCE(AVG((score / total_questions) * 100), 0) as avg_score,
               COALESCE(MAX((score / total_questions) * 100), 0) as max_score
        FROM quiz_attempts
        WHERE user_id = %s
        """,
        (user_id,),
        one=True
    )
    quizzes_completed = q_row["count"] if q_row else 0
    avg_score = round(q_row["avg_score"], 1) if q_row else 0.0
    max_score = round(q_row["max_score"], 1) if q_row else 0.0

    # Upcoming study events count
    ev_row = query_db(
        "SELECT COUNT(*) as count FROM calendar_events WHERE user_id = %s AND completed = 0 AND event_date >= CURDATE()",
        (user_id,),
        one=True
    )
    upcoming_events = ev_row["count"] if ev_row else 0

    # Recent activity stream
    recent_quizzes = query_db(
        "SELECT 'quiz' as type, CONCAT('Completed Quiz in ', category, ' (Score: ', score, '/', total_questions, ')') as title, completed_at as activity_date FROM quiz_attempts WHERE user_id = %s ORDER BY completed_at DESC LIMIT 3",
        (user_id,)
    )
    recent_notes = query_db(
        "SELECT 'note' as type, CONCAT('Updated Note: ', title) as title, updated_at as activity_date FROM notes WHERE user_id = %s ORDER BY updated_at DESC LIMIT 3",
        (user_id,)
    )
    recent_bookmarks = query_db(
        "SELECT 'bookmark' as type, CONCAT('Bookmarked: ', title) as title, saved_at as activity_date FROM bookmarks WHERE user_id = %s ORDER BY saved_at DESC LIMIT 3",
        (user_id,)
    )

    activities = sorted(
        recent_quizzes + recent_notes + recent_bookmarks,
        key=lambda x: str(x.get("activity_date") or ""),
        reverse=True
    )[:6]

    return jsonify({
        "success": True,
        "stats": {
            "total_bookmarks": total_bookmarks,
            "total_notes": total_notes,
            "quizzes_completed": quizzes_completed,
            "avg_quiz_score": avg_score,
            "max_quiz_score": max_score,
            "upcoming_events": upcoming_events
        },
        "recent_activities": activities
    }), 200

@dashboard_bp.route("/recent-notes", methods=["GET"])
@login_required
def get_recent_notes():
    user_id = get_current_user_id()
    notes = query_db(
        "SELECT id, title, category, note_date, updated_at FROM notes WHERE user_id = %s ORDER BY updated_at DESC LIMIT 4",
        (user_id,)
    )
    return jsonify({"success": True, "notes": notes}), 200

@dashboard_bp.route("/headlines", methods=["GET"])
def get_dashboard_headlines():
    result = NewsService.fetch_articles(page=1, page_size=5)
    return jsonify(result), 200
