const paymentService = require('../services/paymentService');

async function createOrder(req, res) {
  try {
    const { registrationId } = req.body || {};
    const data = await paymentService.createOrder(registrationId);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    if (error instanceof paymentService.PaymentError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    console.error('Error creating payment order:', error);
    return res.status(500).json({ success: false, message: 'Failed to create payment order.' });
  }
}

async function verifyPayment(req, res) {
  try {
    const data = await paymentService.verifyPayment(req.body || {});

    if (data.status !== 'CONFIRMED') {
      return res.status(410).json({
        success: false,
        message:
          "Payment received, but your seat could not be confirmed. Please don't pay again. Contact the organisers for a refund.",
        data,
      });
    }

    return res.status(200).json({ success: true, message: 'Payment verified. Registration confirmed.', data });
  } catch (error) {
    if (error instanceof paymentService.PaymentError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    console.error('Error verifying payment:', error);
    return res.status(500).json({ success: false, message: 'Failed to verify payment.' });
  }
}
async function webhook(req, res) {

  try {
    const result = await paymentService.handleWebhook(req.body, req.headers['x-razorpay-signature']);
    console.log('Webhook result:', result);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error instanceof paymentService.PaymentError) {
      console.warn('Webhook rejected:', error.message); 
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    console.error('Webhook error:', error);
    return res.status(500).json({ success: false }); // 500 makes Razorpay retry
  }
}

module.exports = { createOrder, verifyPayment, webhook };
