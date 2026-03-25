const express = require("express");
const { getDashboardSummary } = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorize("admin"), getDashboardSummary);

module.exports = router;
