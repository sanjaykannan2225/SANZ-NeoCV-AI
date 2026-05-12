/* ============================================================
   SANZ NeoCV AI — server.js
   Express.js server entry point
   Sets up middleware, routes, and starts the server
   ============================================================ */

const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const dotenv   = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB Atlas
connectDB();

const app = express();

/* ── Middleware ── */
app.use(cors({
  origin:      process.env.CLIENT_URL || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/* ── API Routes ── */
app.use('/api', require('./routes/authRoutes'));
app.use('/api', require('./routes/uploadRoutes'));
app.use('/api', require('./routes/analysisRoutes'));

/* ── Health Check ── */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SANZ NeoCV AI Backend is running 🚀' });
});

/* ── 404 Handler ── */
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

/* ── Global Error Handler ── */
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

/* ── Start Server ── */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🟢 SANZ NeoCV AI Server running on http://localhost:${PORT}`);
  console.log(`📊 API Health: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
