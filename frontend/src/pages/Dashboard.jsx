
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");

    const fetchDashboardData = async () => {
      try {
        const [profileResponse, notificationResponse] =
          await Promise.all([
            API.get("/profile", {
              headers: { Authorization: `Bearer ${token}` }
            }),
            API.get("/notifications", {
              headers: { Authorization: `Bearer ${token}` }
            })
          ]);

        setProfile(profileResponse.data.user);
        setUnreadCount(notificationResponse.data.unreadCount);
      } catch (error) {
        console.log("Unable to load dashboard data");
      }
    };

    fetchDashboardData();

    const interval = setInterval(async () => {
      try {
        const response = await API.get("/notifications", {
          headers: { Authorization: `Bearer ${token}` }
        });

        setUnreadCount(response.data.unreadCount);
      } catch (error) {
        console.log("Unable to fetch notifications");
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const imageUrl = profile?.profileImage
    ? `http://localhost:5000/${profile.profileImage}`
    : "";

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h2 className="logo">SkillSwap</h2>
        <button onClick={handleLogout}>Logout</button>
      </nav>

      <section className="dashboard-content">

        <div className="dashboard-user">
          {imageUrl ? (
            <img src={imageUrl} alt="Profile" />
          ) : (
            <div className="dashboard-avatar">
              {profile?.name?.charAt(0).toUpperCase() || "U"}
            </div>
          )}

          <div>
            <h1>Welcome, {profile?.name || "Learner"}!</h1>
            <p>Welcome to your SkillSwap dashboard.</p>
          </div>
        </div>

        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h3>👤 My Profile</h3>
            <p>View and update your personal information.</p>
            <button onClick={() => navigate("/profile")}>View Profile</button>
          </div>

          <div className="dashboard-card">
            <h3>📚 My Skills</h3>
            <p>Add skills you can teach and want to learn.</p>
            <button onClick={() => navigate("/skills")}>Manage Skills</button>
          </div>

          <div className="dashboard-card">
            <h3>🤝 Find Partners</h3>
            <p>Connect with people to exchange skills.</p>
            <button onClick={() => navigate("/find-partners")}>Find Partners</button>
          </div>

          <div className="dashboard-card">
            <h3>📩 My Requests</h3>
            <p>View your skill exchange requests.</p>
            <button onClick={() => navigate("/requests")}>View Requests</button>
          </div>

          <div className="dashboard-card">
            <h3>🔔 Notifications</h3>
            {unreadCount > 0 ? (
              <span className="unread-badge">{unreadCount} Unread</span>
            ) : (
              <span className="notification-clear">All caught up!</span>
            )}
            <p>View your latest requests and updates.</p>
            <button onClick={() => navigate("/notifications")}>View Notifications</button>
          </div>

          <div className="dashboard-card">
            <h3>⭐ Feedback & Ratings</h3>
            <p>View ratings and feedback received from other users.</p>
            <button onClick={() => navigate("/feedback")}>View Feedback</button>
          </div>
         <div className="dashboard-card">
  <h3>💬 Chat</h3>
  <p>Chat with your accepted learning partners and share knowledge.</p>
  <button onClick={() => navigate("/chat")}>
    Open Chat
  </button>
</div>
<div className="dashboard-card">
  <h3>📚 Study Materials</h3>
  <p>Share notes, PDFs and learning resources with your partners.</p>
  <button onClick={() => navigate("/materials")}>
    Open Materials
  </button>
</div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
