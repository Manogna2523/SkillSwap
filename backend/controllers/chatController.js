const Message = require("../models/Message");
const path = require("path");

// Get Chat Messages
const getMessages = async (req, res) => {
  try {
    const { receiverId } = req.params;
    const userId = req.user;

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: receiverId },
        { sender: receiverId, receiver: userId }
      ]
    })
      .populate("sender", "name")
      .populate("receiver", "name")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      messages
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getMessages };