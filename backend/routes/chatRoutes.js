const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { getMessages } = require("../controllers/chatController");

// Get messages with selected partner
router.get("/:receiverId", protect, getMessages);

module.exports = router;