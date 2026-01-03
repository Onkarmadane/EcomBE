const express = require('express');
const { getAllOrders, updateStatus, statusSchema } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/orders', authenticate, authorize(['ADMIN']), getAllOrders);
router.patch('/orders/:id/status', authenticate, authorize(['ADMIN']), validate(statusSchema), updateStatus);

module.exports = router;