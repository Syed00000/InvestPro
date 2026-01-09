const cron = require('node-cron');
const Investment = require('../models/Investment');
const ROIHistory = require('../models/ROIHistory');
const User = require('../models/User');

// Daily ROI Calculation Job
// Runs every day at midnight (00:00)
// This function must be IDEMPOTENT to prevent double crediting
const calculateDailyROI = async () => {
    console.log('--- Starting Daily ROI Calculation ---');

    try {
        // 1. Find all active investments
        // We populate user to ensure they still exist
        const activeInvestments = await Investment.find({ status: 'active' }).populate('userId');

        console.log(`Found ${activeInvestments.length} active investments.`);

        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize to midnight for consistent querying

        for (const investment of activeInvestments) {
            // 2. Check if ROI for today already exists for this investment
            // This ensures idempotency.
            const existingROI = await ROIHistory.findOne({
                investmentId: investment.id,
                date: { $gte: today } // Check if any ROI recorded for today or later (just in case)
            });

            if (existingROI) {
                console.log(`ROI already credited for Investment ${investment.id} today.`);
                continue;
            }

            // 3. Calculate ROI Amount
            const roiAmount = (investment.amount * investment.dailyRoiPercentage) / 100;

            // 4. Create History Record
            const roiEntry = await ROIHistory.create({
                userId: investment.userId._id,
                investmentId: investment._id,
                date: today,
                roiAmount: roiAmount,
                isCredited: true
            });

            // 5. Update User Balance and Total Earnings
            const user = await User.findById(investment.userId._id);
            if (user) {
                user.balance += roiAmount;
                user.totalEarnings += roiAmount;
                await user.save();
                console.log(`Credited ${roiAmount} to User ${user.name}`);
            }

            // 6. Check for Investment Completion
            const endDate = new Date(investment.endDate);
            const now = new Date();
            if (now >= endDate) {
                investment.status = 'completed';
                await investment.save();
                console.log(`Investment ${investment._id} completed.`);
            }
        }

        console.log('--- Daily ROI Calculation Completed ---');

    } catch (error) {
        console.error('Error in Daily ROI Calculation:', error);
    }
};

const init = () => {
    // Schedule the task to run at 00:00 every day
    cron.schedule('0 0 * * *', () => {
        calculateDailyROI();
    });
    console.log('Cron Job Initialized: ROI Calculation scheduled for midnight.');
};

module.exports = { init, calculateDailyROI };
