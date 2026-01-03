const Cart = require('../models/cart');
const Joi = require('joi');

const cartItemSchema = Joi.object({
  productId: Joi.string().required(),
  quantity: Joi.number().min(1).required()
});

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
    if (!cart) cart = new Cart({ userId: req.user.id, items: [] });
    res.json({ cart });
  } catch (err) { next(err); }
};

const addItem = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) cart = new Cart({ userId: req.user.id, items: [] });
    const { productId, quantity } = req.body;
    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ productId, quantity });
    }
    await cart.save();
    res.json(cart);
  } catch (err) { next(err); }
};

const removeItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) throw Object.assign(new Error('Cart not found'), { status: 404 });
    cart.items = cart.items.filter(item => item.productId.toString() !== req.params.productId);
    await cart.save();
    res.json(cart);
  } catch (err) { next(err); }
};

module.exports = { getCart, addItem, removeItem, cartItemSchema };