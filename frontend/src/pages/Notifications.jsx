
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await API.get("/notifications", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await API.put(
        `/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      fetchNotifications();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to update notification."
      );
    }
  };

  return (
    <div className="notifications-page">
      <div className="notifications-container">

        <button
          className="notification-back-btn"
          onClick={() => navigate("/dashboard")}
        >
          ← Dashboard
        </button>

        <div className="notifications-header">
          <h1>My Notifications 🔔</h1>
          <p>
            Stay updated with your SkillSwap activities.
          </p>
          <h3>Unread: {unreadCount}</h3>
        </div>

        {loading ? (
          <p>Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="notification-empty">
            <h2>🎉 No Notifications Yet!</h2>
            <p>Your notifications will appear here.</p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map((notification) => (
              <div
                className={`notification-card ${
                  notification.isRead ? "read" : "unread"
                }`}
                key={notification._id}
              >
                <div>
                  <h3>
                    {notification.type === "request"
                      ? "📩 New Request"
                      : notification.type === "accepted"
                      ? "✅ Request Accepted"
                      : "❌ Request Rejected"}
                  </h3>

                  <p>{notification.message}</p>

                  <small>
                    {new Date(
                      notification.createdAt
                    ).toLocaleString()}
                  </small>
                </div>

                {!notification.isRead && (
                  <button
                    onClick={() =>
                      handleMarkAsRead(notification._id)
                    }
                  >
                    Mark as Read
                  </button>
                )}

                {notification.isRead && (
                  <span className="notification-read-label">
                    Read ✓
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {message && <p>{message}</p>}

      </div>
    </div>
  );
}

export default Notifications;
