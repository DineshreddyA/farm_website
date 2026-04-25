require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname)));

// API Routes
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/orders',  require('./routes/orders'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/address', require('./routes/address'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: '🥭 Reddy Farms API is running!' });
});

// Admin dashboard (simple HTML page)
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Fallback — serve index.html for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Reddy Farms server running at http://localhost:${PORT}`);
  console.log(`📊 Admin dashboard: http://localhost:${PORT}/admin`);
});
