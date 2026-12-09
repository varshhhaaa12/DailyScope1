from flask import Blueprint, jsonify
from app.services.notification_service import NotificationService
from app.utils.auth_helpers import login_required, get_current_user_id

notification_bp = Blueprint("notifications", __name__, url_prefix="/api/notifications")

@notification_bp.route("", methods=["GET"])
@login_required
def get_notifications():
    user_id = get_current_user_id()
    result = NotificationService.get_notifications(user_id=user_id)
    return jsonify({
        "success": True,
        **result
    }), 200

@notification_bp.route("/<int:notification_id>/read", methods=["PUT"])
@login_required
def mark_read(notification_id):
    user_id = get_current_user_id()
    ok = NotificationService.mark_read(notification_id=notification_id, user_id=user_id)
    if not ok:
        return jsonify({"success": False, "error": "Notification not found or unauthorized."}), 404

    return jsonify({"success": True, "message": "Marked as read."}), 200

@notification_bp.route("/mark-all-read", methods=["PUT"])
@login_required
def mark_all_read():
    user_id = get_current_user_id()
    count = NotificationService.mark_all_read(user_id=user_id)
    return jsonify({"success": True, "message": f"{count} notifications marked as read."}), 200

@notification_bp.route("/<int:notification_id>", methods=["DELETE"])
@login_required
def delete_notification(notification_id):
    user_id = get_current_user_id()
    ok = NotificationService.delete_notification(notification_id=notification_id, user_id=user_id)
    if not ok:
        return jsonify({"success": False, "error": "Notification not found or unauthorized."}), 404

    return jsonify({"success": True, "message": "Notification deleted."}), 200
