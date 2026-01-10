const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const investmentRoutes = require('./routes/investmentRoutes');
const userRoutes = require('./routes/userRoutes');
const cronRoutes = require('./routes/cronRoutes');

const app = express();
const connectDB = require('./config/db');

// MANUAL CORS MIDDLEWARE - MUST BE FIRST
// This handles preflight requests immediately without accessing DB
app.use((req, res, next) => {
    // Allow multiple origins
    const allowedOrigins = [
        'http://localhost:5173',
        'http://localhost:5000',
        'https://investtest-pied.vercel.app',
        process.env.FRONTEND_URL
    ];

    const origin = req.headers.origin;

    if (allowedOrigins.includes(origin) || !origin) {
        res.setHeader('Access-Control-Allow-Origin', origin || '*');
    } else {
        // Fallback for development/testing
        res.setHeader('Access-Control-Allow-Origin', '*');
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.setHeader('Access-Control-Allow-Credentials', 'true');

    // Handle Preflight immediately
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    next();
});

// Middlewares
app.use(express.json()); // Parse JSON bodies
app.use(helmet()); // Secure HTTP headers
app.use(morgan('dev')); // Logger

// Database Connection Middleware (AFTER CORS)
// Only connects for actual API requests, not preflight
app.use(async (req, res, next) => {
    // Skip DB connection for root route (health check)
    if (req.path === '/') return next();

    try {
        await connectDB();
        next();
    } catch (err) {
        console.error('Database connection failed in middleware:', err);
        res.status(500).json({ message: 'Database Connection Error', error: err.message });
    }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/investments', investmentRoutes);
app.use('/api/user', userRoutes);
app.use('/api/cron', cronRoutes);

// Basic Health Check Route
app.get('/', (req, res) => {
    res.send('Investment Platform API is running...');
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err.message : null
    });
});

module.exports = app;
