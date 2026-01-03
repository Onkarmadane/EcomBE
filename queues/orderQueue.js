const Queue = require('bull');
const Order = require('../models/order');    
const Product = require('../models/product');

const orderQueue = new Queue('orderQueue', process.env.REDIS_URL || 'redis://localhost:6379');

orderQueue.on('failed', (job, err) => {
  console.error(`Job ${job.name} (ID: ${job.id}) failed:`, err.message);
});

orderQueue.process('sendConfirmationEmail', async (job) => {
  const { orderId, userEmail } = job.data;
  console.log(`[EMAIL SIMULATED] Confirmation sent for order ${orderId} to ${userEmail}`);
});

orderQueue.process('orderTimeout', async (job) => {
  const { orderId } = job.data;

  try {
    const order = await Order.findById(orderId);

    if (!order || order.status !== 'PENDING_PAYMENT') {
      console.log(`Order ${orderId} already processed or not pending — skipping cancellation`);
      return;
    }

    order.status = 'CANCELLED';
    await order.save();

    const bulkOps = order.items.map(item => ({
      updateOne: {
        filter: { _id: item.productId },
        update: {
          $inc: {
            availableStock: item.quantity,
            reservedStock: -item.quantity
          }
        }
      }
    }));

    if (bulkOps.length > 0) {
      await Product.bulkWrite(bulkOps);
    }

    console.log(`[TIMEOUT] Order ${orderId} cancelled and stock released`);
  } catch (err) {
    console.error(`Error processing timeout for order ${orderId}:`, err.message);
    throw err; 
  }
});

module.exports = orderQueue;