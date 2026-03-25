const fs = require("fs");
const csv = require("csv-parser");
const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

const results = [];

fs.createReadStream("inventory_sales_25000.csv")
  .pipe(csv())
  .on("data", (data) => {
    // Convert numbers properly
    data.quantity_sold = Number(data.quantity_sold);
    data.unit_price = Number(data.unit_price);
    data.total_sales = Number(data.total_sales);
    data.profit = Number(data.profit);
    data.stock_after = Number(data.stock_after);

    results.push(data);
  })
  .on("end", async () => {
    await Sale.insertMany(results);
    console.log("✅ Data Imported Successfully");
    mongoose.connection.close();
  });