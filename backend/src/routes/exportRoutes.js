const express = require("express");
const { exportSalesCsv } = require("../controllers/exportController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorize("admin", "manager"), exportSalesCsv);

module.exports = router;
