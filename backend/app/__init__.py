import os
from flask import Flask, jsonify
from flask_cors import CORS
from apscheduler.schedulers.background import BackgroundScheduler

from app.config import Config
from app.db import close_db

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Enable CORS with credentials for React frontend
    CORS(
        app,
        supports_credentials=True,
        origins=app.config.get("CORS_ORIGINS", ["http://localhost:5173", "http://127.0.0.1:5173"]),
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    )

    # Teardown database connection
    app.teardown_appcontext(close_db)

    # Register blueprints
    from app.routes.auth_routes import auth_bp
    from app.routes.dashboard_routes import dashboard_bp
    from app.routes.news_routes import news_bp
    from app.routes.bookmark_routes import bookmark_bp
    from app.routes.notes_routes import notes_bp
    from app.routes.quiz_routes import quiz_bp
    from app.routes.calendar_routes import calendar_bp
    from app.routes.notification_routes import notification_bp
    from app.routes.progress_routes import progress_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(news_bp)
    app.register_blueprint(bookmark_bp)
    app.register_blueprint(notes_bp)
    app.register_blueprint(quiz_bp)
    app.register_blueprint(calendar_bp)
    app.register_blueprint(notification_bp)
    app.register_blueprint(progress_bp)

    # Centralized JSON Error handlers
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({"success": False, "error": str(error.description or "Bad request")}), 400

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({"success": False, "error": "Unauthorized access. Please log in."}), 401

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"success": False, "error": "Requested resource was not found."}), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({"success": False, "error": "Internal server error occurred."}), 500

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({
            "status": "healthy",
            "service": "DailyScope API",
            "version": "1.0.0"
        }), 200

    # Optional background task scheduler
    if not app.debug or os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        try:
            from app.services.notification_service import NotificationService
            scheduler = BackgroundScheduler(daemon=True)
            # Check for study events every hour
            scheduler.add_job(
                func=lambda: _run_scheduler_job(app),
                trigger="interval",
                hours=1,
                id="event_reminder_job",
                replace_existing=True
            )
            scheduler.start()
        except Exception as e:
            app.logger.warning(f"Could not start APScheduler: {e}")

    return app

def _run_scheduler_job(app):
    with app.app_context():
        try:
            from app.services.notification_service import NotificationService
            NotificationService.check_and_create_event_reminders()
        except Exception as err:
            app.logger.error(f"Scheduler job error: {err}")
