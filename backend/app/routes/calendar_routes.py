from flask import Blueprint, request, jsonify
from app.db import query_db, execute_db
from app.utils.auth_helpers import login_required, get_current_user_id

calendar_bp = Blueprint("calendar", __name__, url_prefix="/api/calendar")

@calendar_bp.route("/events", methods=["GET"])
@login_required
def get_events():
    user_id = get_current_user_id()
    year = request.args.get("year")
    month = request.args.get("month")

    sql = "SELECT id, user_id, title, description, event_date, completed, created_at FROM calendar_events WHERE user_id = %s"
    params = [user_id]

    if year and month:
        # Match YYYY-MM
        month_str = f"{int(month):02d}"
        pattern = f"{year}-{month_str}%"
        sql += " AND event_date LIKE %s"
        params.append(pattern)

    sql += " ORDER BY event_date ASC, id ASC"
    events = query_db(sql, tuple(params))

    # Also fetch notes associated with dates in this month to show alongside events
    notes_sql = "SELECT id, title, category, note_date FROM notes WHERE user_id = %s AND note_date IS NOT NULL"
    notes_params = [user_id]
    if year and month:
        notes_sql += " AND note_date LIKE %s"
        notes_params.append(pattern)
    notes_sql += " ORDER BY note_date ASC"
    notes = query_db(notes_sql, tuple(notes_params))

    return jsonify({
        "success": True,
        "events": events,
        "date_notes": notes
    }), 200

@calendar_bp.route("/events", methods=["POST"])
@login_required
def create_event():
    user_id = get_current_user_id()
    data = request.get_json() or {}

    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()
    event_date = (data.get("event_date") or "").strip()

    if not title:
        return jsonify({"success": False, "error": "Event title is required."}), 400

    if not event_date:
        return jsonify({"success": False, "error": "Event date is required (YYYY-MM-DD)."}), 400

    event_id, _ = execute_db(
        """
        INSERT INTO calendar_events (user_id, title, description, event_date, completed)
        VALUES (%s, %s, %s, %s, 0)
        """,
        (user_id, title, description, event_date)
    )

    created = query_db(
        "SELECT id, user_id, title, description, event_date, completed, created_at FROM calendar_events WHERE id = %s",
        (event_id,),
        one=True
    )

    return jsonify({
        "success": True,
        "message": "Event created successfully.",
        "event": created
    }), 201

@calendar_bp.route("/events/<int:event_id>", methods=["PUT"])
@login_required
def update_event(event_id):
    user_id = get_current_user_id()
    data = request.get_json() or {}

    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()
    event_date = (data.get("event_date") or "").strip()
    completed = 1 if data.get("completed") else 0

    if not title or not event_date:
        return jsonify({"success": False, "error": "Event title and date are required."}), 400

    _, rows = execute_db(
        """
        UPDATE calendar_events
        SET title = %s, description = %s, event_date = %s, completed = %s
        WHERE id = %s AND user_id = %s
        """,
        (title, description, event_date, completed, event_id, user_id)
    )

    if rows == 0:
        return jsonify({"success": False, "error": "Event not found or unauthorized."}), 404

    updated = query_db(
        "SELECT id, user_id, title, description, event_date, completed, created_at FROM calendar_events WHERE id = %s",
        (event_id,),
        one=True
    )

    return jsonify({
        "success": True,
        "message": "Event updated successfully.",
        "event": updated
    }), 200

@calendar_bp.route("/events/<int:event_id>/toggle", methods=["PATCH"])
@login_required
def toggle_event(event_id):
    user_id = get_current_user_id()
    event = query_db("SELECT completed FROM calendar_events WHERE id = %s AND user_id = %s", (event_id, user_id), one=True)
    if not event:
        return jsonify({"success": False, "error": "Event not found or unauthorized."}), 404

    new_state = 0 if event["completed"] else 1
    execute_db("UPDATE calendar_events SET completed = %s WHERE id = %s", (new_state, event_id))

    return jsonify({
        "success": True,
        "completed": bool(new_state)
    }), 200

@calendar_bp.route("/events/<int:event_id>", methods=["DELETE"])
@login_required
def delete_event(event_id):
    user_id = get_current_user_id()
    _, rows = execute_db(
        "DELETE FROM calendar_events WHERE id = %s AND user_id = %s",
        (event_id, user_id)
    )
    if rows == 0:
        return jsonify({"success": False, "error": "Event not found or unauthorized."}), 404

    return jsonify({"success": True, "message": "Event deleted successfully."}), 200
