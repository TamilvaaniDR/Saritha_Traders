const Sale = require("../models/Sale");

const getDashboardSummary = async (req, res) => {
  try {
    const [kpi, salesTrend, categoryWise, vehicleWise, regionWise, paymentWise, costVsProfit, topProducts, latestSales] =
      await Promise.all([
        Sale.aggregate([
          {
            $group: {
              _id: null,
              totalSales: { $sum: "$total_sales" },
              totalProfit: { $sum: "$profit" },
              totalOrders: { $sum: 1 },
              avgOrderValue: { $avg: "$total_sales" },
              totalCost: { $sum: { $multiply: ["$unit_cost", "$quantity_sold"] } }
            }
          }
        ]),
        Sale.aggregate([
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$sale_date" } },
              totalSales: { $sum: "$total_sales" },
              orders: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } },
          { $limit: 60 }
        ]),
        Sale.aggregate([{ $group: { _id: "$category", totalSales: { $sum: "$total_sales" } } }, { $sort: { totalSales: -1 } }]),
        Sale.aggregate([{ $group: { _id: "$vehicle_type", totalSales: { $sum: "$total_sales" } } }, { $sort: { totalSales: -1 } }]),
        Sale.aggregate([{ $group: { _id: "$region", totalSales: { $sum: "$total_sales" } } }, { $sort: { totalSales: -1 } }]),
        Sale.aggregate([{ $group: { _id: "$payment_method", totalSales: { $sum: "$total_sales" } } }, { $sort: { totalSales: -1 } }]),
        Sale.aggregate([
          {
            $group: {
              _id: null,
              totalCost: { $sum: { $multiply: ["$unit_cost", "$quantity_sold"] } },
              totalProfit: { $sum: "$profit" }
            }
          }
        ]),
        Sale.aggregate([
          { $group: { _id: "$product_name", totalSales: { $sum: "$total_sales" }, quantity: { $sum: "$quantity_sold" } } },
          { $sort: { totalSales: -1 } },
          { $limit: 10 }
        ]),
        Sale.find().sort({ createdAt: -1 }).limit(10)
      ]);

    const current = kpi[0] || { totalSales: 0, totalProfit: 0, totalOrders: 0, avgOrderValue: 0, totalCost: 0 };
    const profitMargin = current.totalSales ? (current.totalProfit / current.totalSales) * 100 : 0;

    return res.json({
      kpis: {
        totalSales: current.totalSales,
        totalProfit: current.totalProfit,
        totalOrders: current.totalOrders,
        avgOrderValue: current.avgOrderValue,
        profitMargin
      },
      salesTrend: salesTrend.map((x) => ({ date: x._id, totalSales: x.totalSales, orders: x.orders })),
      categoryWise,
      vehicleWise,
      regionWise,
      paymentWise,
      costVsProfit: costVsProfit[0] || { totalCost: 0, totalProfit: 0 },
      topProducts,
      latestSales
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch dashboard summary" });
  }
};

module.exports = { getDashboardSummary };
