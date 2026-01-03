const express = require('express');
const { addProduct, updateProduct, deleteProduct, listProducts, productSchema } = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

router.post('/', authenticate, authorize(['ADMIN']), validate(productSchema), addProduct);
router.put('/:id', authenticate, authorize(['ADMIN']), validate(productSchema), updateProduct);
router.delete('/:id', authenticate, authorize(['ADMIN']), deleteProduct);
router.get('/', listProducts);

module.exports = router;