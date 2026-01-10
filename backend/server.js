require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const cronJobs = require('./src/cron/roiCron');

const PORT = process.env.PORT || 5000;

// Connect to Database (Promise-based but no top-level await in older node, handled in app or listen)
// For Vercel serverless, we'll ensure connection inside the handler or middleware if needed,
// but usually top level invocation is fine if cached correctly.
connectDB(); // Initial trigger

// Initialize Cron Jobs (Only for non-serverless environments)
// In Vercel, we use the /api/cron/trigger-roi endpoint instead
if (process.env.NODE_ENV !== 'production') {
    cronJobs.init();
}

// Only listen if this is the main module (local development)
if (require.main === module) {
    (async () => {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
        });
    })();
}

// Export the app for Vercel
module.exports = app;
