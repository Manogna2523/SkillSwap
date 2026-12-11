
const Material = require("../models/Material");
const Request = require("../models/Request");
const path = require("path");

// Upload and Share Material
const uploadMaterial = async (req, res) => {
  try {
    const { receiverId, title } = req.body;
    const senderId = req.user;
    console.log("Receiver ID:", req.body.receiverId);
console.log("Title:", req.body.title);
console.log("Uploaded File:", req.file);

    if (!receiverId || !title || !req.file) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, partner and file."
      });
    }

    // Check accepted learning partnership
    const acceptedRequest = await Request.findOne({
      status: "accepted",
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ]
    });

    if (!acceptedRequest) {
      return res.status(403).json({
        success: false,
        message: "You can share materials only with accepted partners."
      });
    }

    const material = await Material.create({
      sender: senderId,
      receiver: receiverId,
      title: title.trim(),
      fileName: req.file.originalname,
      filePath: req.file.path.replace(/\\/g, "/"),
      fileType: req.file.mimetype
    });

    res.status(201).json({
      success: true,
      message: "Study material shared successfully!",
      material
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Shared Materials
const getMaterials = async (req, res) => {
  try {
    const userId = req.user;
    const { partnerId } = req.params;

    const acceptedRequest = await Request.findOne({
      status: "accepted",
      $or: [
        { sender: userId, receiver: partnerId },
        { sender: partnerId, receiver: userId }
      ]
    });

    if (!acceptedRequest) {
      return res.status(403).json({
        success: false,
        message: "Not an accepted learning partner."
      });
    }

    const materials = await Material.find({
      $or: [
        { sender: userId, receiver: partnerId },
        { sender: partnerId, receiver: userId }
      ]
    })
      .populate("sender", "name")
      .populate("receiver", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      materials
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Download Shared Material
const downloadMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found."
      });
    }

    const userId = req.user.toString();

    const isParticipant =
      material.sender.toString() === userId ||
      material.receiver.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to download this file."
      });
    }

    const acceptedRequest = await Request.findOne({
      status: "accepted",
      $or: [
        {
          sender: material.sender,
          receiver: material.receiver
        },
        {
          sender: material.receiver,
          receiver: material.sender
        }
      ]
    });

    if (!acceptedRequest) {
      return res.status(403).json({
        success: false,
        message: "Learning partnership is not active."
      });
    }

    const fileLocation = path.resolve(material.filePath);

    return res.download(fileLocation, material.fileName);

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  uploadMaterial,
  getMaterials,
  downloadMaterial
};