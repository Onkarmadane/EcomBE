const express = require('express');
const { checkout, pay, getOrders, getOrder } = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/checkout', authenticate, authorize(['USER']), checkout);
router.post('/:id/pay', authenticate, authorize(['USER']), pay);
router.get('/', authenticate, authorize(['USER']), getOrders);
router.get('/:id', authenticate, authorize(['USER']), getOrder);

module.exports = router;