const Sale = require("../models/Sale");
const Product = require("../models/Product");
const User = require("../models/User");
const { buildMatchStage } = require("../utils/saleFilters");

const getAnalytics = async (req, res) => {
  try {
    const match = buildMatchStage(req.query);
    const base = Object.keys(match).length ? [{ $match: match }] : [];

    const [
      kpis,
      categoryWise,
      vehicleWise,
      regionWise,
      paymentWise,
      topProducts,
      bottomProducts,
      salesTrend,
      ordersTrend,
      monthlySales,
      topCustomersAgg,
      repeatCustomersAgg,
      salesByHour,
      dailySalesForBestWorst
    ] = await Promise.all([
      Sale.aggregate([
        ...base,
        {
          $group: {
            _id: null,
            totalSales: { $sum: "$total_sales" },
            totalProfit: { $sum: "$profit" },
            totalOrders: { $sum: 1 },
            avgOrderValue: { $avg: "$total_sales" }
          }
        }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: "$category", totalSales: { $sum: "$total_sales" }, totalProfit: { $sum: "$profit" }, orders: { $sum: 1 } } },
        { $sort: { totalSales: -1 } }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: "$vehicle_type", totalSales: { $sum: "$total_sales" }, orders: { $sum: 1 } } },
        { $sort: { totalSales: -1 } }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: "$region", totalSales: { $sum: "$total_sales" }, totalProfit: { $sum: "$profit" }, orders: { $sum: 1 } } },
        { $sort: { totalSales: -1 } }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: "$payment_method", totalSales: { $sum: "$total_sales" }, orders: { $sum: 1 } } },
        { $sort: { totalSales: -1 } }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: "$product_name", totalSales: { $sum: "$total_sales" }, quantity: { $sum: "$quantity_sold" } } },
        { $sort: { totalSales: -1 } },
        { $limit: 10 }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: "$product_name", totalSales: { $sum: "$total_sales" }, quantity: { $sum: "$quantity_sold" } } },
        { $sort: { totalSales: 1 } },
        { $limit: 10 }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$sale_date" } }, totalSales: { $sum: "$total_sales" } } },
        { $sort: { _id: 1 } }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$sale_date" } }, totalOrders: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$sale_date" } }, totalSales: { $sum: "$total_sales" } } },
        { $sort: { _id: 1 } }
      ]),
      Sale.aggregate([
        ...base,
        { $match: { user_id: { $exists: true, $ne: null } } },
        { $group: { _id: "$user_id", totalSales: { $sum: "$total_sales" }, orders: { $sum: 1 } } },
        { $sort: { totalSales: -1 } },
        { $limit: 10 }
      ]),
      Sale.aggregate([
        ...base,
        { $match: { user_id: { $exists: true, $ne: null } } },
        { $group: { _id: "$user_id", orderCount: { $sum: 1 } } },
        { $match: { orderCount: { $gt: 1 } } },
        { $count: "count" }
      ]),
      Sale.aggregate([
        ...base,
        {
          $group: {
            _id: { $hour: "$sale_date" },
            totalSales: { $sum: "$total_sales" },
            orders: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Sale.aggregate([
        ...base,
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$sale_date" } }, totalSales: { $sum: "$total_sales" } } }
      ])
    ]);

    const computed = kpis[0] || { totalSales: 0, totalProfit: 0, totalOrders: 0, avgOrderValue: 0 };
    const profitMargin = computed.totalSales ? (computed.totalProfit / computed.totalSales) * 100 : 0;
    const profitMarginByCategory = categoryWise.map((item) => ({
      _id: item._id,
      profitMargin: item.totalSales ? (item.totalProfit / item.totalSales) * 100 : 0
    }));

    const userIds = topCustomersAgg.map((t) => t._id).filter(Boolean);
    const users = await User.find({ _id: { $in: userIds } }).select("name email").lean();
    const userMap = Object.fromEntries(users.map((u) => [String(u._id), u]));
    const topCustomers = topCustomersAgg.map((row) => ({
      userId: row._id,
      name: userMap[String(row._id)]?.name || "Unknown",
      email: userMap[String(row._id)]?.email || "",
      totalSales: row.totalSales,
      orders: row.orders
    }));

    const repeatCustomers = repeatCustomersAgg[0]?.count ?? 0;

    let bestDay = null;
    let worstDay = null;
    for (const row of dailySalesForBestWorst) {
      const d = row._id;
      const v = row.totalSales;
      if (bestDay == null || v > bestDay.totalSales) bestDay = { date: d, totalSales: v };
      if (worstDay == null || v < worstDay.totalSales) worstDay = { date: d, totalSales: v };
    }

    const [qtyAgg] = await Sale.aggregate([...base, { $group: { _id: null, totalQty: { $sum: "$quantity_sold" } } }]);
    const totalQtySold = qtyAgg?.totalQty || 0;
    const [avgStockRow] = await Product.aggregate([{ $group: { _id: null, avgStock: { $avg: "$stock" } } }]);
    const averageStockOnHand = avgStockRow?.avgStock || 0;
    const turnoverRate = totalQtySold / Math.max(averageStockOnHand, 1);

    const thirtyAgo = new Date();
    thirtyAgo.setDate(thirtyAgo.getDate() - 30);
    const demandByProduct = await Sale.aggregate([
      { $match: { sale_date: { $gte: thirtyAgo } } },
      { $group: { _id: "$product_name", qty: { $sum: "$quantity_sold" } } }
    ]);
    const demandMap = Object.fromEntries(demandByProduct.map((d) => [d._id, d.qty / 30]));
    const products = await Product.find().select("name stock").lean();
    let coverSum = 0;
    let coverN = 0;
    for (const p of products) {
      const ad = demandMap[p.name] || 0;
      const denom = Math.max(ad, 0.01);
      coverSum += p.stock / denom;
      coverN += 1;
    }
    const estimatedDaysOfCover = coverN ? coverSum / coverN : 0;

    const hasData =
      computed.totalOrders > 0 ||
      categoryWise.length > 0 ||
      vehicleWise.length > 0 ||
      regionWise.length > 0 ||
      paymentWise.length > 0;

    return res.json({
      message: hasData ? "Analytics fetched successfully" : "No data found for selected filters",
      appliedFilters: req.query,
      kpis: { ...computed, profitMargin },
      categoryWise,
      vehicleWise,
      regionWise,
      paymentWise,
      productWise: { top: topProducts, bottom: bottomProducts },
      salesTrend: salesTrend.map((item) => ({ date: item._id, totalSales: item.totalSales })),
      ordersTrend: ordersTrend.map((item) => ({ date: item._id, totalOrders: item.totalOrders })),
      monthlySales: monthlySales.map((item) => ({ date: item._id, totalSales: item.totalSales })),
      profitMarginByCategory,
      customerAnalytics: { topCustomers, repeatCustomers },
      salesInsights: {
        bestDay,
        worstDay,
        salesByHour: salesByHour.map((h) => ({ hour: h._id, totalSales: h.totalSales, orders: h.orders }))
      },
      inventoryInsights: {
        turnoverRate: Math.round(turnoverRate * 100) / 100,
        averageStockOnHand: Math.round(averageStockOnHand * 100) / 100,
        estimatedDaysOfCover: Math.round(estimatedDaysOfCover * 100) / 100
      }
    });
  } catch (error) {
    if (error.message?.startsWith("Invalid") || error.message?.includes("startDate")) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Failed to fetch analytics" });
  }
};

module.exports = { getAnalytics };
