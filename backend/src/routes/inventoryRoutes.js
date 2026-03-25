const express = require("express");
const { getInventory, getReorderAlerts } = require("../controllers/inventoryController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorize("admin", "manager"), getInventory);
router.get("/alerts", protect, authorize("admin", "manager"), getReorderAlerts);

module.exports = router;
