
const Feedback = require("../models/Feedback");
const User = require("../models/User");
const Request = require("../models/Request");

// Submit Feedback
const submitFeedback = async (req, res) => {
  try {
    const { receiverId, rating, comment } = req.body;

    if (!receiverId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Receiver and rating are required"
      });
    }

    if (Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5"
      });
    }

    if (receiverId === req.user) {
      return res.status(400).json({
        success: false,
        message: "You cannot rate yourself"
      });
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Check accepted skill exchange
    const acceptedRequest = await Request.findOne({
      status: "accepted",
      $or: [
        { sender: req.user, receiver: receiverId },
        { sender: receiverId, receiver: req.user }
      ]
    });

    if (!acceptedRequest) {
      return res.status(403).json({
        success: false,
        message: "Feedback is allowed only after an accepted exchange"
      });
    }

    const existingFeedback = await Feedback.findOne({
      sender: req.user,
      receiver: receiverId
    });

    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: "You have already submitted feedback"
      });
    }

    const feedback = await Feedback.create({
      sender: req.user,
      receiver: receiverId,
      rating: Number(rating),
      comment
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Received Feedback

const getMyFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({
      receiver: req.user
    })
      .populate("sender", "name")
      .sort({ createdAt: -1 });

    const totalRatings = feedback.length;

    const averageRating =
      totalRatings === 0
        ? 0
        : feedback.reduce(
            (sum, item) => sum + item.rating,
            0
          ) / totalRatings;

    res.status(200).json({
      success: true,
      count: totalRatings,
      averageRating: Number(averageRating.toFixed(1)),
      feedback
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  submitFeedback,
  getMyFeedback
};
