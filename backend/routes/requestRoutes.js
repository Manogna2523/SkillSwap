
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  sendRequest,
  getMyRequests,
  updateRequestStatus
} = require("../controllers/requestController");

// Send skill exchange request
router.post("/send", protect, sendRequest);

// Get sent and received requests
router.get("/my-requests", protect, getMyRequests);

// Accept or reject request
router.put("/:id/status", protect, updateRequestStatus);

module.exports = router;
