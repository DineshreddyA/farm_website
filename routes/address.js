const express = require('express');
const db      = require('../db/connect');
const auth    = require('../middleware/auth');
const router  = express.Router();

// POST /api/address  — save address for an order
router.post('/', auth, async (req, res) => {
  try {
    const { order_id, house_street, area, city, pincode, phone } = req.body;
    if (!house_street || !area || !city || !pincode || !phone)
      return res.status(400).json({ success: false, message: 'All address fields including phone are required' });

    const result = await db.query(
      `INSERT INTO addresses (user_id, order_id, house_street, area, city, pincode, phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, full_address`,
      [req.user.id, order_id || null, house_street, area, city, pincode, phone]
    );

    // Also update orders table delivery_address
    if (order_id) {
      await db.query(
        `UPDATE orders SET delivery_address = $1 WHERE id = $2 AND user_id = $3`,
        [result.rows[0].full_address, order_id, req.user.id]
      );
    }

    res.status(201).json({ success: true, address_id: result.rows[0].id, full_address: result.rows[0].full_address });
  } catch (err) {
    console.error('Address error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/address — get all addresses for current user
router.get('/', auth, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ success: true, addresses: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
