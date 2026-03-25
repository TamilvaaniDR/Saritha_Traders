const getTest = async (req, res) => {
  try {
    res.json({
      message: 'Test endpoint working',
      data: [
        { product_name: 'Test Product 1', unit_price: 100, category: 'test' },
        { product_name: 'Test Product 2', unit_price: 200, category: 'test' }
      ]
    });
  } catch (error) {
    res.status(500).json({ message: 'Test failed' });
  }
};

module.exports = { getTest };
