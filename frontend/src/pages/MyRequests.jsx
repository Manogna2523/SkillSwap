
import { useEffect, useState } from "react";
import API from "../services/api";

function MyRequests() {
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchRequests = async () => {
    try {
      const response = await API.get("/requests/my-requests", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setSentRequests(response.data.sentRequests);
      setReceivedRequests(response.data.receivedRequests);
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to load requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Accept or Reject Request
  const handleRequestStatus = async (requestId, status) => {
    try {
      const response = await API.put(
        `/requests/${requestId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(response.data.message);

      fetchRequests();
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to update request."
      );
    }
  };

  if (loading) {
    return <h2>Loading requests...</h2>;
  }

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h2 className="logo">SkillSwap</h2>
      </nav>

      <section className="dashboard-content">
        <h1>My Requests</h1>

        <div className="requests-section">

          {/* Sent Requests */}
          <div className="request-group">
            <h2>Sent Requests</h2>

            {sentRequests.length === 0 ? (
              <p>You haven't sent any requests yet.</p>
            ) : (
              <div className="dashboard-cards">
                {sentRequests.map((request) => (
                  <div className="dashboard-card" key={request._id}>
                    <h3>{request.receiver?.name}</h3>
                    <p>Skill: {request.skill}</p>
                    <p>
                      Status: <strong>{request.status}</strong>
                    </p>
                    <p>Message: {request.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Received Requests */}
          <div className="request-group">
            <h2>Received Requests</h2>

            {receivedRequests.length === 0 ? (
              <p>You haven't received any requests yet.</p>
            ) : (
              <div className="dashboard-cards">
                {receivedRequests.map((request) => (
                  <div className="dashboard-card" key={request._id}>
                    <h3>{request.sender?.name}</h3>
                    <p>Skill: {request.skill}</p>
                    <p>
                      Status: <strong>{request.status}</strong>
                    </p>
                    <p>Message: {request.message}</p>

                    {request.status === "pending" && (
                      <div className="request-actions">
                        <button
                          className="accept-btn"
                          onClick={() =>
                            handleRequestStatus(request._id, "accepted")
                          }
                        >
                          Accept
                        </button>

                        <button
                          className="reject-btn"
                          onClick={() =>
                            handleRequestStatus(request._id, "rejected")
                          }
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </section>
    </div>
  );
}

export default MyRequests;
