const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const materialUpload = require("../middleware/materialUpload");

const {
  uploadMaterial,
  getMaterials,
  downloadMaterial
} = require("../controllers/materialController");

// Upload material
router.post(
  "/upload",
  protect,
  materialUpload.single("material"),
  uploadMaterial
);

// Download material
router.get("/download/:id", protect, downloadMaterial);

// Get materials with selected partner
router.get("/:partnerId", protect, getMaterials);

module.exports = router;