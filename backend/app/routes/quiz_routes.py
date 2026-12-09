from flask import Blueprint, request, jsonify
from app.db import query_db
from app.services.quiz_service import QuizService
from app.utils.auth_helpers import login_required, get_current_user_id

quiz_bp = Blueprint("quiz", __name__, url_prefix="/api/quiz")

@quiz_bp.route("/questions", methods=["GET"])
def get_quiz_questions():
    category = request.args.get("category")
    limit = int(request.args.get("limit", 10))
    limit = max(1, min(limit, 30))

    questions = QuizService.get_questions_for_quiz(category=category, limit=limit)
    return jsonify({
        "success": True,
        "questions": questions,
        "count": len(questions),
        "category": category or "All"
    }), 200

@quiz_bp.route("/submit", methods=["POST"])
@login_required
def submit_quiz():
    user_id = get_current_user_id()
    data = request.get_json() or {}

    answers = data.get("answers") or {}
    category = data.get("category", "All")

    if not answers:
        return jsonify({"success": False, "error": "No answers provided for submission."}), 400

    try:
        result = QuizService.submit_quiz_attempt(
            user_id=user_id,
            answers=answers,
            category=category
        )
        return jsonify({
            "success": True,
            "message": "Quiz submitted and evaluated successfully.",
            "result": result
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": f"Failed to grade quiz: {str(e)}"}), 500

@quiz_bp.route("/history", methods=["GET"])
@login_required
def get_quiz_history():
    user_id = get_current_user_id()
    limit = int(request.args.get("limit", 20))
    history = QuizService.get_user_attempts(user_id=user_id, limit=limit)
    return jsonify({
        "success": True,
        "history": history,
        "total": len(history)
    }), 200

@quiz_bp.route("/attempts/<int:attempt_id>", methods=["GET"])
@login_required
def get_attempt_detail(attempt_id):
    user_id = get_current_user_id()
    detail = QuizService.get_attempt_detail(attempt_id=attempt_id, user_id=user_id)
    if not detail:
        return jsonify({"success": False, "error": "Attempt not found or unauthorized."}), 404

    return jsonify({
        "success": True,
        "attempt": detail
    }), 200

@quiz_bp.route("/categories", methods=["GET"])
def get_quiz_categories():
    rows = query_db(
        "SELECT category, COUNT(*) as count FROM quiz_questions GROUP BY category ORDER BY count DESC"
    )
    return jsonify({
        "success": True,
        "categories": rows
    }), 200
