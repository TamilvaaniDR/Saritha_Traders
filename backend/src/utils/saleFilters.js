const normalizeFilterValue = (value) => {
  if (typeof value !== "string") return value;
  return value.trim();
};

const ORDER_STATUSES = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

const buildMatchStage = (query) => {
  const {
    startDate,
    endDate,
    category,
    product,
    region,
    sale_type,
    vehicle,
    payment,
    customer_type,
    delivery_status,
    status
  } = query;
  const match = {};

  if (startDate || endDate) {
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    if (startDate && Number.isNaN(start?.getTime())) {
      throw new Error("Invalid startDate");
    }
    if (endDate && Number.isNaN(end?.getTime())) {
      throw new Error("Invalid endDate");
    }
    if (start && end && start > end) {
      throw new Error("startDate cannot be greater than endDate");
    }
    match.sale_date = {};
    if (start) match.sale_date.$gte = start;
    if (end) match.sale_date.$lte = end;
  }
  if (category) match.category = normalizeFilterValue(category);
  if (product) match.product_name = { $regex: normalizeFilterValue(product), $options: "i" };
  if (region) match.region = normalizeFilterValue(region);
  if (sale_type) match.sale_type = normalizeFilterValue(sale_type);
  if (vehicle) match.vehicle_type = normalizeFilterValue(vehicle);
  if (payment) match.payment_method = normalizeFilterValue(payment);
  if (customer_type) match.customer_type = normalizeFilterValue(customer_type);
  if (delivery_status) match.delivery_status = normalizeFilterValue(delivery_status);
  if (status && ORDER_STATUSES.includes(status)) match.status = status;

  return match;
};

module.exports = { buildMatchStage, normalizeFilterValue, ORDER_STATUSES };
