const express = require('express');
const router = express.Router();
const { calculateDailyROI } = require('../cron/roiCron');

// Manual trigger for ROI calculation
// This can be called by Vercel Cron or external cron service
router.post('/trigger-roi', async (req, res) => {
    try {
        // Simple authentication - use a secret key
        const authHeader = req.headers.authorization;
        const cronSecret = process.env.CRON_SECRET || 'your-secret-key-here';

        if (authHeader !== `Bearer ${cronSecret}`) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        console.log('Manual ROI calculation triggered');
        await calculateDailyROI();

        res.json({
            success: true,
            message: 'ROI calculation completed successfully'
        });
    } catch (error) {
        console.error('Error in manual ROI trigger:', error);
        res.status(500).json({
            success: false,
            message: 'ROI calculation failed',
            error: error.message
        });
    }
});

module.exports = router;
