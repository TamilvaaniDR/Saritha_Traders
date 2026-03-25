const Sale = require("../models/Sale");

/**
 * Simple demand forecast: avg daily qty over last 7 days × 7 = predicted next 7 days demand.
 */
const getForecast = async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 7);

    const rows = await Sale.aggregate([
      { $match: { sale_date: { $gte: since } } },
      {
        $group: {
          _id: "$product_name",
          totalQty: { $sum: "$quantity_sold" }
        }
      },
      {
        $project: {
          _id: 0,
          product_name: "$_id",
          avg_daily_demand: { $divide: ["$totalQty", 7] },
          predicted_demand: { $multiply: [{ $divide: ["$totalQty", 7] }, 7] }
        }
      },
      { $sort: { predicted_demand: -1 } },
      { $limit: 50 }
    ]);

    const normalized = rows.map((r) => ({
      product_name: r.product_name,
      avg_daily_demand: Math.round(r.avg_daily_demand * 100) / 100,
      predicted_demand: Math.round(r.predicted_demand * 100) / 100
    }));

    return res.json({
      message: normalized.length ? "Forecast generated" : "Insufficient data for forecast (need sales in last 7 days)",
      period_days: 7,
      forecast: normalized
    });
  } catch {
    return res.status(500).json({ message: "Failed to generate forecast" });
  }
};

module.exports = { getForecast };
