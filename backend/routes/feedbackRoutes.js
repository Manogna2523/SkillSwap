
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  submitFeedback,
  getMyFeedback
} = require("../controllers/feedbackController");

// Submit Feedback
router.post("/submit", protect, submitFeedback);

// Get My Feedback
router.get("/my-feedback", protect, getMyFeedback);

module.exports = router;
