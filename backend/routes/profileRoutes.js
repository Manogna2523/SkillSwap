
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const {
  getProfile,
  updateProfile,
  uploadProfileImage
} = require("../controllers/profileController");

router.get("/", protect, getProfile);

router.put("/update", protect, updateProfile);

router.post(
  "/upload-image",
  protect,
  upload.single("profileImage"),
  uploadProfileImage
);

module.exports = router;
