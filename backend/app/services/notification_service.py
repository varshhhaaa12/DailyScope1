from datetime import datetime, date
from typing import List, Dict, Any, Optional
from app.db import query_db, execute_db

class NotificationService:
    @staticmethod
    def create_notification(user_id: int, title: str, message: str, notification_type: str = "info") -> int:
        """Create a new notification for a specific user."""
        notif_id, _ = execute_db(
            "INSERT INTO notifications (user_id, title, message, type, is_read) VALUES (%s, %s, %s, %s, 0)",
            (user_id, title, message, notification_type)
        )
        return notif_id

    @staticmethod
    def get_notifications(user_id: int, limit: int = 30) -> Dict[str, Any]:
        """Fetch notifications and unread count for user."""
        items = query_db(
            "SELECT id, title, message, type, is_read, created_at FROM notifications WHERE user_id = %s ORDER BY created_at DESC LIMIT %s",
            (user_id, limit)
        )
        unread_count_row = query_db(
            "SELECT COUNT(*) as count FROM notifications WHERE user_id = %s AND is_read = 0",
            (user_id,),
            one=True
        )
        return {
            "notifications": items,
            "unread_count": unread_count_row["count"] if unread_count_row else 0
        }

    @staticmethod
    def mark_read(notification_id: int, user_id: int) -> bool:
        """Mark single notification as read."""
        notif = query_db("SELECT id FROM notifications WHERE id = %s AND user_id = %s", (notification_id, user_id), one=True)
        if not notif:
            return False
        execute_db(
            "UPDATE notifications SET is_read = 1 WHERE id = %s AND user_id = %s",
            (notification_id, user_id)
        )
        return True

    @staticmethod
    def mark_all_read(user_id: int) -> int:
        """Mark all notifications as read for a user."""
        _, rows = execute_db(
            "UPDATE notifications SET is_read = 1 WHERE user_id = %s",
            (user_id,)
        )
        return rows

    @staticmethod
    def delete_notification(notification_id: int, user_id: int) -> bool:
        """Delete a notification."""
        notif = query_db("SELECT id FROM notifications WHERE id = %s AND user_id = %s", (notification_id, user_id), one=True)
        if not notif:
            return False
        execute_db(
            "DELETE FROM notifications WHERE id = %s AND user_id = %s",
            (notification_id, user_id)
        )
        return True

    @staticmethod
    def check_and_create_event_reminders():
        """Scheduled task to alert users about events scheduled for today."""
        today = date.today().isoformat()
        events = query_db(
            """
            SELECT ce.id, ce.user_id, ce.title, ce.event_date
            FROM calendar_events ce
            WHERE ce.event_date = %s AND ce.completed = 0
            """,
            (today,)
        )
        for ev in events:
            # Check if notification already created today for this event
            existing = query_db(
                """
                SELECT id FROM notifications
                WHERE user_id = %s AND title LIKE %s AND DATE(created_at) = %s
                """,
                (ev["user_id"], f"%{ev['title']}%", today),
                one=True
            )
            if not existing:
                NotificationService.create_notification(
                    user_id=ev["user_id"],
                    title=f"Study Reminder: {ev['title']}",
                    message=f"You have a study event scheduled for today: '{ev['title']}'.",
                    notification_type="event"
                )
