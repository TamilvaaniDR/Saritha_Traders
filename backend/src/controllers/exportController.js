const Sale = require("../models/Sale");
const { buildMatchStage } = require("../utils/saleFilters");

const csvEscape = (val) => {
  const s = val == null ? "" : String(val);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

const exportSalesCsv = async (req, res) => {
  let filter = {};
  try {
    filter = buildMatchStage(req.query);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
  const finalFilter = Object.keys(filter).length ? filter : {};

  try {
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="sales-export-${Date.now()}.csv"`);

    const header =
      "order_id,sale_date,product_name,category,region,status,quantity_sold,unit_price,total_sales,profit,payment_method,user_id\n";
    res.write(header);

    const cursor = Sale.find(finalFilter).sort({ sale_date: -1 }).cursor();
    for await (const doc of cursor) {
      const line = [
        csvEscape(doc.order_id),
        csvEscape(doc.sale_date?.toISOString?.() || doc.sale_date),
        csvEscape(doc.product_name),
        csvEscape(doc.category),
        csvEscape(doc.region),
        csvEscape(doc.status),
        csvEscape(doc.quantity_sold),
        csvEscape(doc.unit_price),
        csvEscape(doc.total_sales),
        csvEscape(doc.profit),
        csvEscape(doc.payment_method),
        csvEscape(doc.user_id)
      ].join(",");
      res.write(`${line}\n`);
    }
    res.end();
  } catch {
    return res.status(500).json({ message: "Export failed" });
  }
};

module.exports = { exportSalesCsv };
