const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    category: { type: String, trim: true, default: "General" },
    sku: { type: String, trim: true },
    stock: { type: Number, default: 0, min: 0 },
    reorderLevel: { type: Number, default: 10, min: 0 },
    reorderFlag: { type: Boolean, default: false },
    unitPrice: { type: Number, default: 0, min: 0 },
    unitCost: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

productSchema.index({ name: 1 });
productSchema.index({ category: 1 });

module.exports = mongoose.model("Product", productSchema);
