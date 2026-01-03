const express = require('express');
const { getCart, addItem, removeItem, cartItemSchema } = require('../controllers/cartController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/', authenticate, authorize(['USER']), getCart);
router.post('/items', authenticate, authorize(['USER']), validate(cartItemSchema), addItem);
router.delete('/items/:productId', authenticate, authorize(['USER']), removeItem);

module.exports = router;