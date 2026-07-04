require('dotenv').config(); // <-- This MUST be line number 1!
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const app = express();

// Fire up database connection
connectDB();

// Core application security layers
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Bind our operational URL paths
app.use('/api/auth', require('./routes/auth'));
app.use('/api/food', require('./routes/food'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Secure backend engine firing on port ${PORT}`));