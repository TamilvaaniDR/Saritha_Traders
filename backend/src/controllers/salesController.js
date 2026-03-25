const Product = require("../models/Product");
const Sale = require("../models/Sale");
const InventoryLog = require("../models/InventoryLog");

const escapeRegex = require("../utils/escapeRegex");

const findProductByName = (product_name) =>
  Product.findOne({ name: { $regex: new RegExp(`^${escapeRegex(product_name.trim())}$`, "i") } });

const createSale = async (req, res) => {
  try {
    const {
      product_name,
      quantity_sold,
      unit_price,
      category,
      region,
      sale_type,
      payment_method,
      vehicle_type,
      customer_type,
      delivery_status,
      unit_cost,
      initial_stock
    } = req.body;

    const qty = Number(quantity_sold);
    const price = Number(unit_price);
    let product = await findProductByName(product_name);

    if (!product) {
      product = await Product.create({
        name: product_name.trim(),
        category: category || "General",
        stock: Number(initial_stock) > 0 ? Number(initial_stock) : 1000,
        reorderLevel: 10,
        unitPrice: price,
        unitCost: price * 0.7
      });
    }

    if (product.stock < qty) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    const total_sales = qty * price;
    const effectiveUnitCost = unit_cost != null && !Number.isNaN(Number(unit_cost)) && Number(unit_cost) >= 0 ? Number(unit_cost) : product.unitCost;
    const profit = qty * (price - effectiveUnitCost);

    product.stock -= qty;
    product.reorderFlag = product.stock < product.reorderLevel;
    await product.save();

    const sale = await Sale.create({
      order_id: `ORD-${Date.now()}`,
      sale_date: new Date(),
      product_id: product._id,
      product_name: product.name,
      category: category || product.category,
      region: region || "Unknown",
      vehicle_type: vehicle_type || "N/A",
      sale_type: sale_type || "offline",
      payment_method: payment_method || "cash",
      customer_type: customer_type || "regular",
      delivery_status: delivery_status || "pending",
      order_status: "confirmed",
      status: "Pending",
      quantity_sold: qty,
      unit_price: price,
      unit_cost: effectiveUnitCost || 0,
      total_sales,
      profit,
      stock_after: product.stock,
      reorder_flag: product.reorderFlag,
      user_id: req.user._id
    });

    await InventoryLog.create({
      product_id: product._id,
      change_type: "stock_out",
      quantity: qty,
      sale_id: sale._id,
      user_id: req.user._id
    });

    const io = req.app.get("io");
    io?.emit("sale:created", { saleId: sale._id, total_sales, profit });
    io?.emit("inventory:updated", {
      productId: product._id,
      name: product.name,
      stock: product.stock,
      reorderLevel: product.reorderLevel,
      reorderFlag: product.reorderFlag
    });

    return res.status(201).json({
      message: "Sale created",
      sale,
      metrics: { total_sales, profit, stock_after: product.stock, reorder_flag: product.reorderFlag }
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Duplicate product name conflict; use existing product name." });
    }
    return res.status(500).json({ message: "Failed to create sale" });
  }
};

const listSales = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const search = (req.query.search || "").trim();
    const category = (req.query.category || "").trim();
    const status = (req.query.status || "").trim();

    const filter = {};
    if (search) {
      filter.$or = [
        { product_name: { $regex: escapeRegex(search), $options: "i" } },
        { order_id: { $regex: escapeRegex(search), $options: "i" } }
      ];
    }
    if (category) filter.category = category;
    if (status) filter.status = status;

    const [items, total] = await Promise.all([
      Sale.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("user_id", "name email")
        .lean(),
      Sale.countDocuments(filter)
    ]);

    items.forEach((row) => {
      if (!row.status) row.status = "Delivered";
    });

    return res.json({
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0
    });
  } catch {
    return res.status(500).json({ message: "Failed to list sales" });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({ message: "Order not found" });
    }

    sale.status = req.body.status;
    await sale.save();

    req.app.get("io")?.emit("order:status_updated", {
      saleId: sale._id,
      status: sale.status,
      user_id: sale.user_id
    });

    return res.json({ message: "Status updated", sale });
  } catch {
    return res.status(500).json({ message: "Failed to update status" });
  }
};

const getMySales = async (req, res) => {
  const sales = await Sale.find({ user_id: req.user._id }).sort({ createdAt: -1 }).lean();
  const normalized = sales.map((s) => ({ ...s, status: s.status || "Delivered" }));
  return res.json(normalized);
};

module.exports = { createSale, getMySales, listSales, updateOrderStatus };
