const express = require('express');
const cors = require('cors');
require('dotenv').config();
const admin = require('firebase-admin');

// Initialize Firebase Admin with error handling
let admin_initialized = false;

try {
  const serviceAccount = require('./firebase-key.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL,
  });
  admin_initialized = true;
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Firebase initialization error:', error.message);
  console.log('Make sure firebase-key.json is in the backend folder');
}

const db = admin_initialized ? admin.firestore() : null;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
if (admin_initialized) {
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/recipes', require('./routes/recipes'));
  app.use('/api/comments', require('./routes/comments'));
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server running', firebase: admin_initialized ? 'connected' : 'not configured' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  if (!admin_initialized) {
    console.log('\n⚠️  WARNING: Firebase not initialized. Check your firebase-key.json file.\n');
  }
});

module.exports = { db, admin };

