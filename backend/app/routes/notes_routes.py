from datetime import date
from flask import Blueprint, request, jsonify
from app.db import query_db, execute_db
from app.utils.auth_helpers import login_required, get_current_user_id
from app.utils.sanitizer import sanitize_html

notes_bp = Blueprint("notes", __name__, url_prefix="/api/notes")

@notes_bp.route("", methods=["GET"])
@login_required
def get_notes():
    user_id = get_current_user_id()
    category = request.args.get("category")
    query = request.args.get("q", "").strip()

    sql = """
        SELECT id, user_id, title, content, category, note_date, created_at, updated_at
        FROM notes
        WHERE user_id = %s
    """
    params = [user_id]

    if category and category.lower() != "all":
        sql += " AND category = %s"
        params.append(category)

    if query:
        sql += " AND (title LIKE %s OR content LIKE %s)"
        like_q = f"%{query}%"
        params.extend([like_q, like_q])

    sql += " ORDER BY updated_at DESC"
    notes = query_db(sql, tuple(params))

    return jsonify({
        "success": True,
        "notes": notes,
        "total": len(notes)
    }), 200

@notes_bp.route("/<int:note_id>", methods=["GET"])
@login_required
def get_single_note(note_id):
    user_id = get_current_user_id()
    note = query_db(
        "SELECT id, user_id, title, content, category, note_date, created_at, updated_at FROM notes WHERE id = %s AND user_id = %s",
        (note_id, user_id),
        one=True
    )
    if not note:
        return jsonify({"success": False, "error": "Note not found or unauthorized."}), 404

    return jsonify({"success": True, "note": note}), 200

@notes_bp.route("", methods=["POST"])
@login_required
def create_note():
    user_id = get_current_user_id()
    data = request.get_json() or {}

    title = (data.get("title") or "").strip()
    raw_content = data.get("content") or ""
    category = (data.get("category") or "General").strip()
    note_date = data.get("note_date") or date.today().isoformat()

    if not title:
        return jsonify({"success": False, "error": "Note title is required."}), 400

    clean_content = sanitize_html(raw_content)

    note_id, _ = execute_db(
        """
        INSERT INTO notes (user_id, title, content, category, note_date)
        VALUES (%s, %s, %s, %s, %s)
        """,
        (user_id, title, clean_content, category, note_date)
    )

    created_note = query_db(
        "SELECT id, user_id, title, content, category, note_date, created_at, updated_at FROM notes WHERE id = %s",
        (note_id,),
        one=True
    )

    return jsonify({
        "success": True,
        "message": "Note created successfully.",
        "note": created_note
    }), 201

@notes_bp.route("/<int:note_id>", methods=["PUT"])
@login_required
def update_note(note_id):
    user_id = get_current_user_id()
    data = request.get_json() or {}

    title = (data.get("title") or "").strip()
    raw_content = data.get("content") or ""
    category = (data.get("category") or "General").strip()
    note_date = data.get("note_date")

    if not title:
        return jsonify({"success": False, "error": "Note title cannot be empty."}), 400

    clean_content = sanitize_html(raw_content)

    # Verify ownership
    existing = query_db("SELECT id FROM notes WHERE id = %s AND user_id = %s", (note_id, user_id), one=True)
    if not existing:
        return jsonify({"success": False, "error": "Note not found or unauthorized."}), 404

    if note_date:
        execute_db(
            """
            UPDATE notes
            SET title = %s, content = %s, category = %s, note_date = %s
            WHERE id = %s AND user_id = %s
            """,
            (title, clean_content, category, note_date, note_id, user_id)
        )
    else:
        execute_db(
            """
            UPDATE notes
            SET title = %s, content = %s, category = %s
            WHERE id = %s AND user_id = %s
            """,
            (title, clean_content, category, note_id, user_id)
        )

    updated_note = query_db(
        "SELECT id, user_id, title, content, category, note_date, created_at, updated_at FROM notes WHERE id = %s",
        (note_id,),
        one=True
    )

    return jsonify({
        "success": True,
        "message": "Note updated successfully.",
        "note": updated_note
    }), 200

@notes_bp.route("/<int:note_id>", methods=["DELETE"])
@login_required
def delete_note(note_id):
    user_id = get_current_user_id()
    _, rows = execute_db(
        "DELETE FROM notes WHERE id = %s AND user_id = %s",
        (note_id, user_id)
    )
    if rows == 0:
        return jsonify({"success": False, "error": "Note not found or unauthorized."}), 404

    return jsonify({"success": True, "message": "Note deleted successfully."}), 200

@notes_bp.route("/categories", methods=["GET"])
@login_required
def get_note_categories():
    user_id = get_current_user_id()
    rows = query_db(
        "SELECT DISTINCT category FROM notes WHERE user_id = %s AND category IS NOT NULL AND category != '' ORDER BY category ASC",
        (user_id,)
    )
    categories = [r["category"] for r in rows]
    return jsonify({"success": True, "categories": categories}), 200
