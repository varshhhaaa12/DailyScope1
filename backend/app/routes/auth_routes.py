import re
import json
from flask import Blueprint, request, jsonify, session
from app.db import query_db, execute_db
from app.utils.auth_helpers import hash_password, check_password, login_required, get_current_user_id

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

EMAIL_REGEX = r"^[^@]+@[^@]+\.[^@]+$"

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    username = (data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    full_name = (data.get("full_name") or "").strip()

    # Validation
    if not username or len(username) < 3:
        return jsonify({"success": False, "error": "Username must be at least 3 characters long."}), 400

    if not email or not re.match(EMAIL_REGEX, email):
        return jsonify({"success": False, "error": "Please provide a valid email address."}), 400

    if not password or len(password) < 6:
        return jsonify({"success": False, "error": "Password must be at least 6 characters long."}), 400

    # Check for existing user
    existing = query_db(
        "SELECT id, username, email FROM users WHERE username = %s OR email = %s",
        (username, email),
        one=True
    )
    if existing:
        if existing["username"].lower() == username.lower():
            return jsonify({"success": False, "error": "Username is already taken."}), 409
        if existing["email"].lower() == email.lower():
            return jsonify({"success": False, "error": "Email is already registered."}), 409

    pwd_hash = hash_password(password)

    try:
        user_id, _ = execute_db(
            "INSERT INTO users (username, email, password_hash, full_name) VALUES (%s, %s, %s, %s)",
            (username, email, pwd_hash, full_name or username)
        )

        # Initialize default user preferences
        execute_db(
            "INSERT INTO user_preferences (user_id, theme, notification_preferences) VALUES (%s, %s, %s)",
            (user_id, "light", json.dumps({"daily_digest": True, "quiz_reminders": True, "event_alerts": True}))
        )

        # Welcome notification
        execute_db(
            "INSERT INTO notifications (user_id, title, message, type) VALUES (%s, %s, %s, %s)",
            (user_id, "Welcome to DailyScope!", "Start by exploring today's curated headlines, testing your knowledge with a quiz, and creating rich-text study notes.", "info")
        )

        session.permanent = True
        session["user_id"] = user_id

        return jsonify({
            "success": True,
            "message": "Registration successful.",
            "user": {
                "id": user_id,
                "username": username,
                "email": email,
                "full_name": full_name or username,
                "theme": "light",
                "notification_preferences": {"daily_digest": True, "quiz_reminders": True, "event_alerts": True}
            }
        }), 201
    except Exception as e:
        return jsonify({"success": False, "error": f"Failed to register user: {str(e)}"}), 500

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    identifier = (data.get("identifier") or data.get("username") or data.get("email") or "").strip()
    password = data.get("password") or ""

    if not identifier or not password:
        return jsonify({"success": False, "error": "Please provide username/email and password."}), 400

    user = query_db(
        "SELECT id, username, email, password_hash, full_name FROM users WHERE username = %s OR email = %s",
        (identifier, identifier.lower()),
        one=True
    )

    if not user or not check_password(user["password_hash"], password):
        return jsonify({"success": False, "error": "Invalid username/email or password."}), 401

    session.permanent = True
    session["user_id"] = user["id"]

    # Retrieve preferences
    pref = query_db(
        "SELECT theme, notification_preferences FROM user_preferences WHERE user_id = %s",
        (user["id"],),
        one=True
    )
    theme = pref["theme"] if pref else "light"
    notif_pref = pref["notification_preferences"] if pref and pref.get("notification_preferences") else {"daily_digest": True, "quiz_reminders": True, "event_alerts": True}
    if isinstance(notif_pref, str):
        try:
            notif_pref = json.loads(notif_pref)
        except Exception:
            notif_pref = {"daily_digest": True, "quiz_reminders": True, "event_alerts": True}

    return jsonify({
        "success": True,
        "message": "Login successful.",
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
            "full_name": user["full_name"],
            "theme": theme,
            "notification_preferences": notif_pref
        }
    }), 200

@auth_bp.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"success": True, "message": "Logged out successfully."}), 200

@auth_bp.route("/me", methods=["GET"])
@login_required
def get_me():
    user_id = get_current_user_id()
    user = query_db(
        "SELECT id, username, email, full_name, created_at FROM users WHERE id = %s",
        (user_id,),
        one=True
    )
    if not user:
        return jsonify({"success": False, "error": "User not found."}), 404

    pref = query_db(
        "SELECT theme, notification_preferences FROM user_preferences WHERE user_id = %s",
        (user_id,),
        one=True
    )
    theme = pref["theme"] if pref else "light"
    notif_pref = pref["notification_preferences"] if pref and pref.get("notification_preferences") else {"daily_digest": True, "quiz_reminders": True, "event_alerts": True}
    if isinstance(notif_pref, str):
        try:
            notif_pref = json.loads(notif_pref)
        except Exception:
            notif_pref = {"daily_digest": True, "quiz_reminders": True, "event_alerts": True}

    return jsonify({
        "success": True,
        "user": {
            **user,
            "theme": theme,
            "notification_preferences": notif_pref
        }
    }), 200

@auth_bp.route("/profile", methods=["PUT"])
@login_required
def update_profile():
    user_id = get_current_user_id()
    data = request.get_json() or {}
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()

    if email and not re.match(EMAIL_REGEX, email):
        return jsonify({"success": False, "error": "Invalid email address format."}), 400

    if email:
        existing = query_db(
            "SELECT id FROM users WHERE email = %s AND id != %s",
            (email, user_id),
            one=True
        )
        if existing:
            return jsonify({"success": False, "error": "Email is already in use by another account."}), 409

    execute_db(
        "UPDATE users SET full_name = %s, email = COALESCE(NULLIF(%s, ''), email) WHERE id = %s",
        (full_name, email, user_id)
    )

    return jsonify({
        "success": True,
        "message": "Profile updated successfully."
    }), 200

@auth_bp.route("/preferences", methods=["PUT"])
@login_required
def update_preferences():
    user_id = get_current_user_id()
    data = request.get_json() or {}
    theme = data.get("theme", "light")
    notif_prefs = data.get("notification_preferences", {})

    pref_json = json.dumps(notif_prefs) if isinstance(notif_prefs, dict) else notif_prefs

    execute_db(
        """
        INSERT INTO user_preferences (user_id, theme, notification_preferences)
        VALUES (%s, %s, %s)
        ON DUPLICATE KEY UPDATE theme = VALUES(theme), notification_preferences = VALUES(notification_preferences)
        """,
        (user_id, theme, pref_json)
    )

    return jsonify({
        "success": True,
        "message": "Preferences saved."
    }), 200

@auth_bp.route("/change-password", methods=["PUT"])
@login_required
def change_password():
    user_id = get_current_user_id()
    data = request.get_json() or {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    if not current_password or not new_password:
        return jsonify({"success": False, "error": "Both current and new passwords are required."}), 400

    if len(new_password) < 6:
        return jsonify({"success": False, "error": "New password must be at least 6 characters long."}), 400

    user = query_db("SELECT password_hash FROM users WHERE id = %s", (user_id,), one=True)
    if not user or not check_password(user["password_hash"], current_password):
        return jsonify({"success": False, "error": "Incorrect current password."}), 400

    new_hash = hash_password(new_password)
    execute_db("UPDATE users SET password_hash = %s WHERE id = %s", (new_hash, user_id))

    return jsonify({"success": True, "message": "Password updated successfully."}), 200
