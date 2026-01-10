require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const cronJobs = require('./src/cron/roiCron');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Initialize Cron Jobs (Only for non-serverless environments)
// In Vercel, we use the /api/cron/trigger-roi endpoint instead
if (process.env.NODE_ENV !== 'production') {
    cronJobs.init();
}

// Only listen if this is the main module (local development)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
}

// Export the app for Vercel
module.exports = app;
