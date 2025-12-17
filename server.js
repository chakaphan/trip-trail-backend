require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { testConnection } = require('./config/database');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Import routes
const userRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const memoryRoutes = require('./routes/memory');

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to TripTrail API' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/memory', memoryRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 5000;

// Test database connection before starting server
testConnection().then((connected) => {
  if (connected) {
    app.listen(PORT, () => {
      console.log(`✅ Server is running on port ${PORT}`);
    });
  } else {
    console.error('⚠️ Server started without database connection');
    app.listen(PORT, () => {
      console.log(`⚠️ Server is running on port ${PORT} (Database connection failed)`);
    });
  }
});

module.exports = app;
