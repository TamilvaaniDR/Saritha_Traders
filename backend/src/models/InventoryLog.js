const mongoose = require("mongoose");

const inventoryLogSchema = new mongoose.Schema(
  {
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    change_type: { type: String, enum: ["stock_in", "stock_out"], required: true },
    quantity: { type: Number, required: true, min: 0 },
    sale_id: { type: mongoose.Schema.Types.ObjectId, ref: "Sale" },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    note: { type: String, trim: true }
  },
  { timestamps: true }
);

inventoryLogSchema.index({ product_id: 1, createdAt: -1 });
inventoryLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model("InventoryLog", inventoryLogSchema);
