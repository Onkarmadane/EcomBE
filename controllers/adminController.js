const Order = require('../models/order');
const Joi = require('joi');

const statusSchema = Joi.object({
  status: Joi.string().valid('SHIPPED', 'DELIVERED').required()
});

const getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = status ? { status } : {};
    const orders = await Order.find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort('-createdAt');
    res.json(orders);
  } catch (err) { next(err); }
};

const updateStatus = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });
    res.json(order);
  } catch (err) { next(err); }
};

module.exports = { getAllOrders, updateStatus, statusSchema };