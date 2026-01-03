const Product = require('../models/product');
const Joi = require('joi');

const productSchema = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().required(),
  description: Joi.string(),
  availableStock: Joi.number().required()
});

const addProduct = async (req, res, next) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (err) { next(err); }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) throw Object.assign(new Error('Product not found'), { status: 404 });
    res.json(product);
  } catch (err) { next(err); }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw Object.assign(new Error('Product not found'), { status: 404 });
    res.json({ message: 'Product deleted', name: product.name });
  } catch (err) { next(err); }
};

const listProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = 'name', name } = req.query;
    const query = name ? { name: { $regex: name, $options: 'i' } } : {};
    const products = await Product.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ products });
  } catch (err) { next(err); }
};

module.exports = { addProduct, updateProduct, deleteProduct, listProducts, productSchema };