
const Request = require("../models/Request");
const User = require("../models/User");
const Notification = require("../models/Notification");

// Send Skill Exchange Request
const sendRequest = async (req, res) => {
  try {
    const { receiverId, skill, message } = req.body;

    if (!receiverId || !skill) {
      return res.status(400).json({
        success: false,
        message: "Receiver and skill are required"
      });
    }

    if (receiverId === req.user) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a request to yourself"
      });
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const existingRequest = await Request.findOne({
      sender: req.user,
      receiver: receiverId,
      skill,
      status: "pending"
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "Request already sent"
      });
    }

    const newRequest = await Request.create({
      sender: req.user,
      receiver: receiverId,
      skill,
      message
    });

    // Notify receiver
    await Notification.create({
      user: receiverId,
      message: "You received a new skill exchange request.",
      type: "request"
    });

    res.status(201).json({
      success: true,
      message: "Request sent successfully",
      request: newRequest
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get Sent and Received Requests
const getMyRequests = async (req, res) => {
  try {
    const sentRequests = await Request.find({
      sender: req.user
    }).populate("receiver", "name email");

    const receivedRequests = await Request.find({
      receiver: req.user
    }).populate("sender", "name email");

    res.status(200).json({
      success: true,
      sentRequests,
      receivedRequests
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Accept or Reject Request
const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request status"
      });
    }

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (request.receiver.toString() !== req.user) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this request"
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Request is already processed"
      });
    }

    request.status = status;
    await request.save();

    // Notify request sender
    await Notification.create({
      user: request.sender,
      message:
        status === "accepted"
          ? "Your skill exchange request has been accepted!"
          : "Your skill exchange request has been rejected.",
      type: status
    });

    res.status(200).json({
      success: true,
      message: `Request ${status} successfully`,
      request
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  sendRequest,
  getMyRequests,
  updateRequestStatus
};
