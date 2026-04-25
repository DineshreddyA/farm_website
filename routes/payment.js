const express = require('express');
const db      = require('../db/connect');
const auth    = require('../middleware/auth');
const router  = express.Router();

function buildUpiLink(upiId, name, amount, orderId, note) {
  const params = new URLSearchParams({
    pa: upiId,
    pn: name,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: note || `Reddy Farms Order #${orderId}`,
  });
  return `upi://pay?${params.toString()}`;
}

// POST /api/payment/upi-link
router.post('/upi-link', auth, async (req, res) => {
  try {
    const { order_id, amount } = req.body;
    if (!order_id) return res.status(400).json({ success: false, message: 'order_id required' });

    const check = await db.query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [order_id, req.user.id]);
    if (check.rows.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });

    const payAmount = amount || 100;
    const upiId    = process.env.UPI_ID   || 'reddyfarms@upi';
    const upiName  = process.env.UPI_NAME || 'Reddy Farms';
    const upiLink  = buildUpiLink(upiId, upiName, payAmount, order_id, `Token for Order #${order_id}`);

    await db.query(
      'INSERT INTO payments (order_id, user_id, amount, payment_type, status) VALUES ($1, $2, $3, $4, $5)',
      [order_id, req.user.id, payAmount, 'token', 'pending']
    );

    res.json({ success: true, upi_link: upiLink, upi_id: upiId, upi_name: upiName, amount: payAmount, order_id });
  } catch (err) {
    console.error('Payment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/payment/confirm
router.post('/confirm', auth, async (req, res) => {
  try {
    const { order_id, upi_ref } = req.body;
    if (!order_id || !upi_ref)
      return res.status(400).json({ success: false, message: 'order_id and upi_ref required' });

    await db.query(
      `UPDATE payments SET upi_ref = $1, status = 'confirmed'
       WHERE order_id = $2 AND user_id = $3 AND payment_type = 'token'`,
      [upi_ref, order_id, req.user.id]
    );
    await db.query(
      `UPDATE orders SET payment_status = 'token_paid' WHERE id = $1 AND user_id = $2`,
      [order_id, req.user.id]
    );

    res.json({ success: true, message: '✅ Payment confirmed! Your reservation is locked in.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
