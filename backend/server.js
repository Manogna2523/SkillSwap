
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const chatRoutes = require("./routes/chatRoutes");
const jwt = require("jsonwebtoken");
const Message = require("./models/Message");
const Request = require("./models/Request");
const materialRoutes = require("./routes/materialRoutes");

require("dotenv").config();

const connectDB = require("./config/db");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});
// Authenticate Socket Connection
io.use((socket, next) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error("Authentication required"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id || decoded._id;
    next();
  } catch (error) {
    next(new Error("Invalid token"));
  }
});

// Real-Time Chat
io.on("connection", (socket) => {
  console.log("User connected:", socket.userId);

  // Join personal room
  socket.join(socket.userId.toString());

  // Send Message
  socket.on("sendMessage", async (data) => {
    try {
      const { receiverId, message } = data;

      if (!receiverId || !message || !message.trim()) return;

      // Check accepted learning request
      const acceptedRequest = await Request.findOne({
        status: "accepted",
        $or: [
          { sender: socket.userId, receiver: receiverId },
          { sender: receiverId, receiver: socket.userId }
        ]
      });

      if (!acceptedRequest) {
        socket.emit("messageError", "Chat is allowed only with accepted partners.");
        return;
      }

      // Save message
      const newMessage = await Message.create({
        sender: socket.userId,
        receiver: receiverId,
        message: message.trim()
      });

      const savedMessage = await Message.findById(newMessage._id)
        .populate("sender", "name")
        .populate("receiver", "name");

      // Deliver to sender and receiver
      io.to(socket.userId.toString())
        .to(receiverId.toString())
        .emit("receiveMessage", savedMessage);

    } catch (error) {
      console.log("Chat Error:", error.message);
      socket.emit("messageError", "Message could not be sent.");
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);
  });
});

// Middleware
app.use(cors());
app.use(express.json());
// Block public access to study materials
app.use("/uploads/materials", (req, res) => {
  res.status(403).json({
    success: false,
    message: "Please use the secure download API."
  });
});
app.use("/uploads", express.static("uploads"));
app.use("/api/chat", chatRoutes);
app.use("/api/materials", materialRoutes);


// Import Routes
const authRoutes = require("./routes/authRoutes");
const skillRoutes = require("./routes/skillRoutes");
const requestRoutes = require("./routes/requestRoutes");
const profileRoutes = require("./routes/profileRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// Connect Routes
app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/notifications", notificationRoutes);

// Home API
app.get("/", (req, res) => {
  res.send("Welcome to SkillSwap API!");
});

// Test API
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "SkillSwap Backend is working!"
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

 server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
};
startServer();
