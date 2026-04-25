const express = require('express');
const db      = require('../db/connect');
const auth    = require('../middleware/auth');
const router  = express.Router();

// POST /api/orders
router.post('/', auth, async (req, res) => {
  try {
    const { variety, weight_kg, price_per_kg, total_price, packaging_charge, token_amount, delivery_address, notes } = req.body;
    if (!variety || !weight_kg || !price_per_kg || !total_price)
      return res.status(400).json({ success: false, message: 'Missing order details' });

    const result = await db.query(
      `INSERT INTO orders (user_id, variety, weight_kg, price_per_kg, total_price, packaging_charge, token_amount, delivery_address, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [req.user.id, variety, weight_kg, price_per_kg, total_price,
       packaging_charge || 0, token_amount || Math.ceil(total_price / 2),
       delivery_address || '', notes || '']
    );

    res.status(201).json({
      success: true,
      message: 'Order placed! Pay ₹100 token to confirm your reservation.',
      order_id: result.rows[0].id
    });
  } catch (err) {
    console.error('Order error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/orders/mine
router.get('/mine', auth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT o.*, p.status as payment_confirmed, p.upi_ref
       FROM orders o
       LEFT JOIN payments p ON p.order_id = o.id AND p.payment_type = 'token'
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, orders: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/orders  (admin)
router.get('/', auth, async (req, res) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Admin only' });
  try {
    const result = await db.query(
      `SELECT o.*, u.name as customer_name, u.phone as customer_phone,
              p.status as payment_confirmed, p.upi_ref
       FROM orders o
       JOIN users u ON u.id = o.user_id
       LEFT JOIN payments p ON p.order_id = o.id AND p.payment_type = 'token'
       ORDER BY o.created_at DESC`
    );
    res.json({ success: true, orders: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/orders/:id/status  (admin)
router.patch('/:id/status', auth, async (req, res) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Admin only' });
  try {
    const { payment_status } = req.body;
    await db.query('UPDATE orders SET payment_status = $1 WHERE id = $2', [payment_status, req.params.id]);
    res.json({ success: true, message: 'Order status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
