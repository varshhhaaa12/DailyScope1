import os
import mysql.connector
from mysql.connector import Error, pooling
from flask import g, current_app

def get_connection():
    """Create and return a MySQL connection using configured socket or host/port."""
    if 'db' not in g:
        unix_socket = current_app.config.get("MYSQL_UNIX_SOCKET")
        user = current_app.config.get("MYSQL_USER", "root")
        password = current_app.config.get("MYSQL_PASSWORD", "")
        database = current_app.config.get("MYSQL_DB", "dailyscope")
        host = current_app.config.get("MYSQL_HOST", "127.0.0.1")
        port = current_app.config.get("MYSQL_PORT", 3306)

        conn = None
        # Try unix socket first if it exists
        if unix_socket and os.path.exists(unix_socket):
            try:
                conn = mysql.connector.connect(
                    unix_socket=unix_socket,
                    user=user,
                    password=password,
                    database=database,
                    autocommit=False,
                    charset="utf8mb4",
                    use_unicode=True
                )
            except Error as err:
                current_app.logger.warning(f"Unix socket connection failed ({err}), falling back to TCP...")

        # Fallback to TCP if socket connection wasn't established
        if conn is None:
            conn = mysql.connector.connect(
                host=host,
                port=port,
                user=user,
                password=password,
                database=database,
                autocommit=False,
                charset="utf8mb4",
                use_unicode=True
            )

        g.db = conn

    return g.db

def close_db(e=None):
    """Closes the database connection at the end of the request."""
    db = g.pop('db', None)
    if db is not None and db.is_connected():
        db.close()

def query_db(query, params=(), one=False):
    """Execute a SELECT query and return dictionary results."""
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(query, params)
        rows = cursor.fetchall()
        return (rows[0] if rows else None) if one else rows
    finally:
        cursor.close()

def execute_db(query, params=(), commit=True):
    """Execute an INSERT, UPDATE, or DELETE query. Returns (lastrowid, rowcount)."""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(query, params)
        if commit:
            conn.commit()
        last_id = cursor.lastrowid
        row_count = cursor.rowcount
        return last_id, row_count
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        cursor.close()
