const Product = require("../models/Product");
const Sale = require("../models/Sale");
const escapeRegex = require("../utils/escapeRegex");

const getInventory = async (req, res) => {
  try {
    let baseFilter = {};
    const q = (req.query.search || "").trim();
    if (q) {
      baseFilter.$or = [
        { name: { $regex: escapeRegex(q), $options: "i" } },
        { category: { $regex: escapeRegex(q), $options: "i" } }
      ];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

    let products = await Product.find(baseFilter).sort({ updatedAt: -1 });

    if (!products.length) {
      const fallback = await Sale.aggregate([
        { $sort: { sale_date: -1 } },
        {
          $group: {
            _id: "$product_name",
            category: { $first: "$category" },
            stock: { $first: "$stock_after" }
          }
        },
        { $project: { _id: 0, name: "$_id", category: 1, stock: 1 } }
      ]);

      if (fallback.length) {
        await Product.insertMany(
          fallback.map((item) => ({
            name: item.name,
            category: item.category || "General",
            stock: Number(item.stock) || 0,
            reorderLevel: 10,
            reorderFlag: (Number(item.stock) || 0) < 10
          })),
          { ordered: false }
        ).catch(() => null);
        products = await Product.find(baseFilter).sort({ updatedAt: -1 });
      }
    }

    const total = await Product.countDocuments(baseFilter);
    const paged = await Product.find(baseFilter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const withStatus = paged.map((p) => {
      let stockStatus = "high";
      if (p.stock < p.reorderLevel) stockStatus = "low";
      else if (p.stock <= p.reorderLevel * 2) stockStatus = "medium";
      return { ...p, stockStatus };
    });

    const lowStockCount = await Product.countDocuments({ $expr: { $lt: ["$stock", "$reorderLevel"] } });
    const lowStockItemsRaw = await Product.find({ $expr: { $lt: ["$stock", "$reorderLevel"] } })
      .sort({ stock: 1 })
      .limit(100)
      .lean();
    const lowStockItems = lowStockItemsRaw.map((p) => ({ ...p, stockStatus: "low" }));

    return res.json({
      totalProducts: total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 0,
      lowStockCount,
      lowStockItems,
      products: withStatus
    });
  } catch {
    return res.status(500).json({ message: "Failed to fetch inventory" });
  }
};

const getReorderAlerts = async (req, res) => {
  const alerts = await Product.find({ $expr: { $lte: ["$stock", "$reorderLevel"] } }).sort({ stock: 1 });
  return res.json(alerts);
};

module.exports = { getInventory, getReorderAlerts };
