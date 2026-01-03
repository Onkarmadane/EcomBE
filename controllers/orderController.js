const Order = require('../models/order');       
const Product = require('../models/product');
const Payment = require('../models/payment');
const Cart = require('../models/cart');
const orderQueue = require('../queues/orderQueue');
const user = require('../models/user');

const checkout = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart || cart.items.length === 0) {
      const err = new Error('Cart is empty');
      err.status = 400;
      throw err;
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = await Product.findById(item.productId);

      if (!product) {
        const err = new Error('Product not found');
        err.status = 404;
        throw err;
      }

      if (product.availableStock < item.quantity) {
        const err = new Error(`Insufficient stock for ${product.name}`);
        err.status = 400;
        throw err;
      }

      product.availableStock -= item.quantity;
      product.reservedStock += item.quantity;
      await product.save();

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        priceAtPurchase: product.price,
      });

      totalAmount += product.price * item.quantity;
    }

    const order = new Order({
      userId: req.user.id,
      items: orderItems,
      totalAmount,
      status: 'PENDING_PAYMENT',
    });
    await order.save();

    cart.items = [];
    await cart.save();

        res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

const pay = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });
    if (order.userId.toString() !== req.user.id) throw Object.assign(new Error('Unauthorized'), { status: 403 });
    if (order.status !== 'PENDING_PAYMENT') throw Object.assign(new Error(`Order cannot be paid: current status is ${order.status}`), { status: 400 });

    const payment = new Payment({
      orderId: order._id,
      transactionId: 'mock_tx_' + Date.now(),
      amount: order.totalAmount,
      status: 'SUCCESS',
    });
    await payment.save();

    order.status = 'PAID';
    await order.save();

    const bulkOps = order.items.map(item => ({
      updateOne: {
        filter: { _id: item.productId },
        update: { $inc: { reservedStock: -item.quantity } }
      }
    }));
    if (bulkOps.length > 0) await Product.bulkWrite(bulkOps);

    console.log(`Payment successful for order ${order._id}`);

    res.json({
      message: 'Payment successful',
      order,
      payment,
    });
  } catch (err) {
    next(err);
  }
};
const getOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json(orders);
  } catch (err) {
    next(err);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!order) {
      const err = new Error('Order not found');
      err.status = 404;
      throw err;
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
};

module.exports = { checkout, pay, getOrders, getOrder };