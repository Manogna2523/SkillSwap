
import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import API from "../services/api";

function Chat() {
  const [partners, setPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const socketRef = useRef(null);

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const currentUserId = currentUser?.id || currentUser?._id;

  // Fetch accepted learning partners
  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const response = await API.get("/requests/my-requests", {
          headers: { Authorization: `Bearer ${token}` }
        });

        const data = response.data;

        const requests = Array.isArray(data)
          ? data
          : [
              ...(data.sentRequests || []),
              ...(data.receivedRequests || [])
            ];

        const accepted = requests.filter(
          (request) => request.status === "accepted"
        );

        const uniquePartners = new Map();

        accepted.forEach((request) => {
          const senderId =
            request.sender?._id || request.sender;

          const partner =
            senderId?.toString() === currentUserId?.toString()
              ? request.receiver
              : request.sender;

          if (partner?._id) {
            uniquePartners.set(partner._id.toString(), partner);
          }
        });

        setPartners(Array.from(uniquePartners.values()));
      } catch (error) {
        setError("Unable to load chat partners.");
      }
    };

    fetchPartners();
  }, []);

  // Fetch previous messages
  useEffect(() => {
    if (!selectedPartner) return;

    const fetchMessages = async () => {
      try {
        const response = await API.get(
          `/chat/${selectedPartner._id}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        setMessages(response.data.messages || []);
      } catch (error) {
        setError("Unable to load messages.");
      }
    };

    setMessages([]);
    fetchMessages();
  }, [selectedPartner]);

  // Real-time Socket Connection
  useEffect(() => {
    if (!selectedPartner) return;

    const socket = io("http://localhost:5000", {
      auth: { token }
    });

    socketRef.current = socket;

    socket.on("receiveMessage", (newMessage) => {
      const senderId =
        newMessage.sender?._id || newMessage.sender;

      const receiverId =
        newMessage.receiver?._id || newMessage.receiver;

      const partnerId = selectedPartner._id;

      if (
        (senderId?.toString() === currentUserId?.toString() &&
          receiverId?.toString() === partnerId.toString()) ||
        (senderId?.toString() === partnerId.toString() &&
          receiverId?.toString() === currentUserId?.toString())
      ) {
        setMessages((previous) => {
          if (previous.some((item) => item._id === newMessage._id)) {
            return previous;
          }

          return [...previous, newMessage];
        });
      }
    });

    socket.on("messageError", (errorMessage) => {
      setError(errorMessage);
    });

    socket.on("connect_error", () => {
      setError("Chat connection failed. Please try again.");
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [selectedPartner, token]);

  // Send Message
  const sendMessage = () => {
    if (!message.trim() || !selectedPartner) return;

    if (!socketRef.current?.connected) {
      setError("Chat is not connected. Please try again.");
      return;
    }

    socketRef.current.emit("sendMessage", {
      receiverId: selectedPartner._id,
      message: message.trim()
    });

    setMessage("");
    setError("");
  };

  return (
    <div className="chat-page">

      <h1>SkillSwap Chat 💬</h1>

      <div className="chat-container">

        {/* Learning Partners */}
        <div className="chat-partners">

          <h3>💜 Learning Partners</h3>

          {partners.length === 0 ? (
            <p>No accepted partners yet.</p>
          ) : (
            partners.map((partner) => (
              <button
                key={partner._id}
                className={
                  selectedPartner?._id === partner._id
                    ? "chat-partner active"
                    : "chat-partner"
                }
                onClick={() => {
                  setSelectedPartner(partner);
                  setError("");
                }}
              >
                <div className="chat-avatar">
                  {partner.name?.charAt(0).toUpperCase()}
                </div>

                <div className="chat-partner-info">
                  <strong>{partner.name}</strong>
                  <small>Learning Partner</small>
                </div>
              </button>
            ))
          )}

        </div>

        {/* Chat Window */}
        <div className="chat-window">

          {selectedPartner ? (
            <>

              <div className="chat-header">
                <div className="chat-avatar header-avatar">
                  {selectedPartner.name?.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3>{selectedPartner.name}</h3>
                  <p>Learning Partner</p>
                </div>
              </div>

              <div className="chat-messages">

                {messages.length === 0 ? (
                  <div className="chat-empty">
                    <h2>Start Learning Together! 💜</h2>
                    <p>Send your first message.</p>
                  </div>
                ) : (
                  messages.map((item) => {
                    const senderId =
                      item.sender?._id || item.sender;

                    const isSent =
                      senderId?.toString() === currentUserId?.toString();

                    return (
                      <div
                        key={item._id}
                        className={
                          isSent
                            ? "chat-message sent"
                            : "chat-message received"
                        }
                      >
                        {item.message}
                      </div>
                    );
                  })
                )}

              </div>

              <div className="chat-input-area">

                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage();
                  }}
                />

                <button onClick={sendMessage}>
                  Send ➤
                </button>

              </div>

            </>
          ) : (
            <div className="chat-empty">
              <h2>Welcome to SkillSwap! 💜</h2>
              <p>Select a learning partner to start chatting.</p>
            </div>
          )}

        </div>

      </div>

      {error && <p className="chat-error">{error}</p>}

    </div>
  );
}

export default Chat;
