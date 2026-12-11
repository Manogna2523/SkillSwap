
import { useEffect, useState } from "react";
import API from "../services/api";

function Feedback() {
  const [feedback, setFeedback] = useState([]);
  const [users, setUsers] = useState([]);
  const [receiverId, setReceiverId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const fetchData = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const feedbackResponse = await API.get(
        "/feedback/my-feedback",
        { headers }
      );

      setFeedback(feedbackResponse.data.feedback);
      setAverageRating(feedbackResponse.data.averageRating || 0);

      const requestResponse = await API.get(
        "/requests/my-requests",
        { headers }
      );

      const sent = requestResponse.data.sentRequests || [];
      const received = requestResponse.data.receivedRequests || [];

      const acceptedUsers = [
        ...sent.filter(r => r.status === "accepted").map(r => r.receiver),
        ...received.filter(r => r.status === "accepted").map(r => r.sender)
      ];

      const uniqueUsers = [
        ...new Map(
          acceptedUsers
            .filter(user => user && user._id !== currentUser?.id)
            .map(user => [user._id, user])
        ).values()
      ];

      setUsers(uniqueUsers);
    } catch (error) {
      setMessage("Unable to load feedback data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post(
        "/feedback/submit",
        { receiverId, rating: Number(rating), comment },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(response.data.message);
      setReceiverId("");
      setRating(5);
      setComment("");
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to submit feedback."
      );
    }
  };

  if (loading) {
    return <h2>Loading feedback...</h2>;
  }

  return (
    <div className="feedback-page">
      <nav className="navbar">
        <h2 className="logo">SkillSwap</h2>
      </nav>

      <main className="feedback-container">

        <div className="feedback-header">
          <h1>Feedback & Ratings</h1>
          <p>Share your experience and appreciate your learning partners.</p>
        </div>

        <section className="feedback-form-card">
          <div className="feedback-icon">⭐</div>
          <h2>Share Your Experience</h2>
          <p className="feedback-subtitle">
            Your feedback helps our community grow.
          </p>

          <form onSubmit={handleSubmit} className="feedback-form">

            <label>Select Learning Partner</label>
            <select
              value={receiverId}
              onChange={(e) => setReceiverId(e.target.value)}
              required
            >
              <option value="">Choose a user</option>
              {users.map(user => (
                <option key={user._id} value={user._id}>
                  {user.name}
                </option>
              ))}
            </select>

            <label>How was your experience?</label>
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            >
              <option value="5">⭐⭐⭐⭐⭐ - Excellent</option>
              <option value="4">⭐⭐⭐⭐ - Very Good</option>
              <option value="3">⭐⭐⭐ - Good</option>
              <option value="2">⭐⭐ - Average</option>
              <option value="1">⭐ - Poor</option>
            </select>

            <label>Write Your Feedback</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your learning experience..."
              rows="5"
            />

            <button type="submit" disabled={!users.length}>
              Submit Feedback
            </button>
          </form>

          {message && <p className="feedback-message">{message}</p>}
        </section>

        <section className="received-feedback">
            <div className="average-rating-card">
  <h3>Your Average Rating</h3>

  <div className="average-stars">
    {"⭐".repeat(Math.round(averageRating))}
  </div>

  <h1>{averageRating.toFixed(1)} / 5</h1>

  <p>Based on {feedback.length} reviews</p>
</div>
          <h2>Received Feedback</h2>
          <p className="feedback-subtitle">
            See what others say about your teaching.
          </p>

          {feedback.length === 0 ? (
            <div className="empty-feedback">
              <span>💬</span>
              <h3>No Feedback Yet</h3>
              <p>Your received ratings and reviews will appear here.</p>
            </div>
          ) : (
            <div className="feedback-grid">
              {feedback.map(item => (
                <div className="feedback-review-card" key={item._id}>
                  <h3>{item.sender?.name || "User"}</h3>
                  <div className="review-stars">
                    {"⭐".repeat(item.rating)}
                  </div>
                  <p>{item.comment || "No comment provided."}</p>
                  <small>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </small>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default Feedback;
