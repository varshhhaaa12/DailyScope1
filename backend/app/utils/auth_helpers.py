from functools import wraps
from flask import session, request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
from app.db import query_db

def hash_password(password: str) -> str:
    """Generate a secure hash for a password."""
    return generate_password_hash(password)

def check_password(password_hash: str, password: str) -> bool:
    """Verify a plain-text password against the hash."""
    return check_password_hash(password_hash, password)

def get_current_user_id():
    """Retrieve the current user ID from session or Authorization header."""
    user_id = session.get("user_id")
    if user_id:
        return int(user_id)
    
    # Optional Authorization header fallback for API/testing convenience:
    # Authorization: Bearer <user_id>
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ", 1)[1].strip()
        if token.isdigit():
            return int(token)
    return None

def get_current_user():
    """Retrieve the full user record for the current session."""
    user_id = get_current_user_id()
    if not user_id:
        return None
    user = query_db(
        "SELECT id, username, email, full_name, created_at FROM users WHERE id = %s",
        (user_id,),
        one=True
    )
    return user

def login_required(f):
    """Decorator to protect API routes requiring authentication."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        user_id = get_current_user_id()
        if not user_id:
            return jsonify({
                "success": False,
                "error": "Authentication required. Please log in."
            }), 401
        
        # Verify user still exists
        user = query_db("SELECT id FROM users WHERE id = %s", (user_id,), one=True)
        if not user:
            session.clear()
            return jsonify({
                "success": False,
                "error": "Session invalid or user account no longer exists."
            }), 401
        
        g.user_id = user_id
        return f(*args, **kwargs)
    return decorated_function
