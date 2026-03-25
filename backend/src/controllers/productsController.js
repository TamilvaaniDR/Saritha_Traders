const fs = require('fs');
const path = require('path');

const getProducts = async (req, res) => {
  try {
    const csvPath = path.join(__dirname, '..', '..', 'inventory_sales_25000.csv');
    
    // Check if file exists
    if (!fs.existsSync(csvPath)) {
      return res.status(404).json({ message: 'Products data file not found' });
    }
    
    // Read CSV file
    const csvData = fs.readFileSync(csvPath, 'utf8');
    const lines = csvData.split('\n');
    
    // Parse CSV data - simplified approach
    const products = [];
    
    // Skip header and process data rows
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Simple split by comma - basic approach
      const parts = line.split(',');
      if (parts.length >= 4) { // Ensure we have basic fields
        const product = {
          product_name: parts[2]?.replace(/"/g, '') || '', // product_name is 3rd column
          unit_price: parseFloat(parts[4]) || 0, // unit_price is 5th column
          category: parts[3]?.replace(/"/g, '') || '' // category is 4th column
        };
        
        if (product.product_name) {
          products.push(product);
        }
        
        // Limit to first 12 products for display
        if (products.length >= 12) break;
      }
    }

    res.json({
      message: 'Products fetched successfully',
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Error reading products:', error);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

module.exports = { getProducts };
