from flask import Blueprint, request, jsonify
from app.db import query_db, execute_db
from app.utils.auth_helpers import login_required, get_current_user_id

bookmark_bp = Blueprint("bookmarks", __name__, url_prefix="/api/bookmarks")

@bookmark_bp.route("", methods=["GET"])
@login_required
def get_bookmarks():
    user_id = get_current_user_id()
    category = request.args.get("category")
    query = request.args.get("q", "").strip()

    sql = "SELECT id, article_url, title, source, category, image_url, description, published_at, saved_at FROM bookmarks WHERE user_id = %s"
    params = [user_id]

    if category and category.lower() != "all":
        sql += " AND category = %s"
        params.append(category)

    if query:
        sql += " AND (title LIKE %s OR description LIKE %s OR source LIKE %s)"
        like_q = f"%{query}%"
        params.extend([like_q, like_q, like_q])

    sql += " ORDER BY saved_at DESC"
    bookmarks = query_db(sql, tuple(params))

    return jsonify({
        "success": True,
        "bookmarks": bookmarks,
        "total": len(bookmarks)
    }), 200

@bookmark_bp.route("", methods=["POST"])
@login_required
def add_bookmark():
    user_id = get_current_user_id()
    data = request.get_json() or {}

    article_url = (data.get("article_url") or data.get("url") or "").strip()
    title = (data.get("title") or "").strip()
    source = (data.get("source") or "News").strip()
    category = (data.get("category") or "General").strip()
    image_url = (data.get("image_url") or "").strip()
    description = (data.get("description") or "").strip()
    published_at = (data.get("published_at") or "").strip()

    if not article_url or not title:
        return jsonify({"success": False, "error": "Article URL and title are required."}), 400

    # Prevent duplicate bookmark
    existing = query_db(
        "SELECT id FROM bookmarks WHERE user_id = %s AND article_url = %s",
        (user_id, article_url),
        one=True
    )
    if existing:
        return jsonify({
            "success": True,
            "message": "Article already bookmarked.",
            "bookmark_id": existing["id"],
            "already_exists": True
        }), 200

    bookmark_id, _ = execute_db(
        """
        INSERT INTO bookmarks (user_id, article_url, title, source, category, image_url, description, published_at)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (user_id, article_url, title, source, category, image_url, description, published_at)
    )

    return jsonify({
        "success": True,
        "message": "Article bookmarked successfully.",
        "bookmark_id": bookmark_id
    }), 201

@bookmark_bp.route("/<int:bookmark_id>", methods=["DELETE"])
@login_required
def delete_bookmark(bookmark_id):
    user_id = get_current_user_id()
    _, rows = execute_db(
        "DELETE FROM bookmarks WHERE id = %s AND user_id = %s",
        (bookmark_id, user_id)
    )
    if rows == 0:
        return jsonify({"success": False, "error": "Bookmark not found or unauthorized."}), 404

    return jsonify({"success": True, "message": "Bookmark removed."}), 200

@bookmark_bp.route("/by-url", methods=["DELETE"])
@login_required
def delete_bookmark_by_url():
    user_id = get_current_user_id()
    url = request.args.get("url") or (request.get_json() or {}).get("article_url")
    if not url:
        return jsonify({"success": False, "error": "Article URL is required."}), 400

    _, rows = execute_db(
        "DELETE FROM bookmarks WHERE user_id = %s AND article_url = %s",
        (user_id, url)
    )
    return jsonify({"success": True, "message": "Bookmark removed.", "removed": rows > 0}), 200

@bookmark_bp.route("/check", methods=["GET"])
@login_required
def check_bookmark():
    user_id = get_current_user_id()
    url = request.args.get("url", "").strip()
    if not url:
        return jsonify({"is_bookmarked": False}), 200

    existing = query_db(
        "SELECT id FROM bookmarks WHERE user_id = %s AND article_url = %s",
        (user_id, url),
        one=True
    )
    return jsonify({"is_bookmarked": bool(existing), "bookmark_id": existing["id"] if existing else None}), 200
