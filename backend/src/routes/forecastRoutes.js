const express = require("express");
const { getForecast } = require("../controllers/forecastController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorize("admin", "manager"), getForecast);

module.exports = router;
