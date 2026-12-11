
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  updateSkills,
  getMySkills,
  findPartners
} = require("../controllers/skillController");

// Update my skills
router.put("/update", protect, updateSkills);

// Get my skills
router.get("/my-skills", protect, getMySkills);

// Find learning partners
router.get("/find-partners", protect, findPartners);

module.exports = router;
