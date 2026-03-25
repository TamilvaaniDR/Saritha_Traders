const express = require("express");
const { createSale, getMySales, listSales, updateOrderStatus } = require("../controllers/salesController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { validate, createSaleSchema, updateOrderStatusSchema } = require("../middleware/validate");

const router = express.Router();

router.post("/", protect, authorize("admin", "staff", "user"), validate(createSaleSchema), createSale);
router.get("/my-orders", protect, authorize("staff", "user"), getMySales);
router.get("/", protect, authorize("admin"), listSales);
router.put("/:id/status", protect, authorize("admin"), validate(updateOrderStatusSchema), updateOrderStatus);

module.exports = router;
