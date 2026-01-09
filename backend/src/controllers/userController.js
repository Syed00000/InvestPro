const User = require('../models/User');
const Investment = require('../models/Investment');
const ROIHistory = require('../models/ROIHistory');
const ReferralIncome = require('../models/ReferralIncome');

// @desc    Get dashboard summary stats
// @route   GET /api/user/dashboard
// @access  Private
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user._id;

        // 1. Get User Balance & Total Earnings
        const user = await User.findById(userId);

        // 2. Calculate Active Investments
        const activeInvestmentsCount = await Investment.countDocuments({ userId, status: 'active' });
        const totalInvestedResult = await Investment.aggregate([
            { $match: { userId: userId } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalInvested = totalInvestedResult[0] ? totalInvestedResult[0].total : 0;

        // 3. Referral Income Stats
        const totalReferralIncomeResult = await ReferralIncome.aggregate([
            { $match: { toUser: userId } },
            { $group: { _id: null, total: { $sum: '$commission' } } }
        ]);
        const totalReferralIncome = totalReferralIncomeResult[0] ? totalReferralIncomeResult[0].total : 0;

        // 4. Calculate Daily ROI (today's earnings)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayROI = await ROIHistory.aggregate([
            {
                $match: {
                    userId: userId,
                    date: { $gte: today, $lt: tomorrow }
                }
            },
            { $group: { _id: null, total: { $sum: '$roiAmount' } } }
        ]);
        const dailyROI = todayROI[0] ? todayROI[0].total : 0;

        res.json({
            balance: user.balance,
            totalEarnings: user.totalEarnings,
            activeInvestmentsCount,
            totalInvested,
            totalReferralIncome,
            dailyROI,
            referralCode: user.referralCode
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get ROI history
// @route   GET /api/user/roi-history
// @access  Private
const getROIHistory = async (req, res) => {
    try {
        const history = await ROIHistory.find({ userId: req.user._id })
            .sort({ date: -1 })
            .limit(30) // Last 30 entries
            .populate('investmentId', 'plan amount');

        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Referral Tree (Multi-level nested)
// @route   GET /api/user/referrals
// @access  Private
const getReferrals = async (req, res) => {
    try {
        // Build nested referral tree using aggregation
        const buildReferralTree = async (userId, level = 1, maxLevel = 3) => {
            if (level > maxLevel) return [];

            const directReferrals = await User.find({ referredBy: userId })
                .select('name email createdAt totalEarnings referralCode')
                .lean();

            // Recursively get children for each referral
            for (let referral of directReferrals) {
                referral.level = level;
                referral.children = await buildReferralTree(referral._id, level + 1, maxLevel);
            }

            return directReferrals;
        };

        const referralTree = await buildReferralTree(req.user._id);

        res.json(referralTree);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Level Income breakdown
// @route   GET /api/user/level-income
// @access  Private
const getLevelIncome = async (req, res) => {
    try {
        const levelIncomeBreakdown = await ReferralIncome.aggregate([
            { $match: { toUser: req.user._id } },
            {
                $group: {
                    _id: '$level',
                    total: { $sum: '$commission' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.json(levelIncomeBreakdown);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Deposit money (TESTING ONLY)
// @route   POST /api/user/deposit
// @access  Private
const deposit = async (req, res) => {
    try {
        const { amount } = req.body;
        const user = await User.findById(req.user._id);

        user.balance += Number(amount);
        await user.save();

        res.json({ message: `Successfully deposited ${amount}`, newBalance: user.balance });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDashboardStats, getROIHistory, getReferrals, getLevelIncome, deposit };
