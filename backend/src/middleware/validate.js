const Joi = require("joi");
const { ORDER_STATUSES } = require("../utils/saleFilters");

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().lowercase().max(255).required(),
  password: Joi.string().min(6).max(128).required(),
  role: Joi.string().valid("admin", "manager", "staff", "user").default("staff")
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().required()
});

const createSaleSchema = Joi.object({
  product_name: Joi.string().trim().min(1).max(200).required(),
  quantity_sold: Joi.number().positive().required(),
  unit_price: Joi.number().min(0).required(),
  category: Joi.string().trim().max(100).allow("", null),
  region: Joi.string().trim().max(100).allow("", null),
  sale_type: Joi.string().trim().max(50).allow("", null),
  payment_method: Joi.string().trim().max(50).allow("", null),
  vehicle_type: Joi.string().trim().max(100).allow("", null),
  customer_type: Joi.string().trim().max(50).allow("", null),
  delivery_status: Joi.string().trim().max(50).allow("", null),
  unit_cost: Joi.number().min(0).allow(null),
  initial_stock: Joi.number().min(0).allow(null)
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid(...ORDER_STATUSES).required()
});

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    const message = error.details.map((d) => d.message).join("; ");
    return res.status(400).json({ message });
  }
  req.body = value;
  next();
};

module.exports = {
  registerSchema,
  loginSchema,
  createSaleSchema,
  updateOrderStatusSchema,
  validate
};
