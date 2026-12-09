import os
import sys
import mysql.connector
from dotenv import load_dotenv

# Load env variables
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

def init_database():
    """Initializes the MySQL database using schema.sql and seed.sql."""
    host = os.getenv("MYSQL_HOST", "127.0.0.1")
    port = int(os.getenv("MYSQL_PORT", 3306))
    unix_socket = os.getenv("MYSQL_UNIX_SOCKET", "/tmp/mysqlrun/mysql.sock")
    user = os.getenv("MYSQL_USER", "root")
    password = os.getenv("MYSQL_PASSWORD", "")
    database = os.getenv("MYSQL_DB", "dailyscope")

    print(f"Connecting to MySQL (host={host}, port={port}, socket={unix_socket}, user={user})...")

    conn = None
    if unix_socket and os.path.exists(unix_socket):
        try:
            conn = mysql.connector.connect(
                unix_socket=unix_socket,
                user=user,
                password=password
            )
        except Exception as e:
            print(f"Socket connection failed ({e}), trying TCP...")

    if conn is None:
        conn = mysql.connector.connect(
            host=host,
            port=port,
            user=user,
            password=password
        )

    cursor = conn.cursor()

    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    schema_file = os.path.join(base_dir, "database", "schema.sql")
    seed_file = os.path.join(base_dir, "database", "seed.sql")

    def run_sql_file(file_path):
        print(f"Executing {file_path}...")
        with open(file_path, "r", encoding="utf-8") as f:
            sql = f.read()

        statements = [s.strip() for s in sql.split(";") if s.strip()]
        for stmt in statements:
            try:
                cursor.execute(stmt)
            except Exception as e:
                print(f"Notice on statement: {e}")
        conn.commit()

    if os.path.exists(schema_file):
        run_sql_file(schema_file)
    else:
        print(f"Schema file not found: {schema_file}")

    if os.path.exists(seed_file):
        run_sql_file(seed_file)
    else:
        print(f"Seed file not found: {seed_file}")

    # Ensure demo user password hash matches 'password123'
    try:
        from werkzeug.security import generate_password_hash
        pwd_hash = generate_password_hash("password123")
        cursor.execute("UPDATE users SET password_hash = %s WHERE username = 'demo_aspirant'", (pwd_hash,))
        conn.commit()
        print("Updated demo_aspirant password hash for 'password123'")
    except Exception as e:
        print(f"Notice updating demo password: {e}")

    cursor.close()
    conn.close()
    print("Database initialization and seeding completed successfully!")

if __name__ == "__main__":
    init_database()
