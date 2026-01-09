const Investment = require('../models/Investment');
const User = require('../models/User');
const ROIHistory = require('../models/ROIHistory');
const { distributeReferralCommissions } = require('../services/referralService');

// @desc    Create new investment
// @route   POST /api/investments
// @access  Private
const createInvestment = async (req, res) => {
    try {
        const { amount, plan } = req.body;
        const userId = req.user._id;

        // 1. Basic Validation
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        const user = await User.findById(userId);

        // 2. Check Balance
        if (user.balance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        // 3. Define Plan Details
        let dailyRoiPercentage = 1.0;
        let durationDays = 30;

        if (plan === 'Standard') {
            dailyRoiPercentage = 1.5;
            durationDays = 60;
        } else if (plan === 'Premium') {
            dailyRoiPercentage = 2.0;
            durationDays = 90;
        }

        const endDate = new Date();
        endDate.setDate(endDate.getDate() + durationDays);

        // 4. Create Investment
        const investment = await Investment.create({
            userId,
            amount,
            plan,
            dailyRoiPercentage,
            endDate,
        });

        if (investment) {
            // 5. Deduct Balance
            user.balance -= amount;
            await user.save();

            // 6. Distribute Referral Commissions (Async, don't wait)
            distributeReferralCommissions(userId, amount);

            res.status(201).json(investment);
        } else {
            res.status(400).json({ message: 'Invalid investment data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get my investments
// @route   GET /api/investments/my
// @access  Private
const getMyInvestments = async (req, res) => {
    try {
        const investments = await Investment.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json(investments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single investment by ID
// @route   GET /api/investments/:id
// @access  Private
const getInvestmentById = async (req, res) => {
    try {
        const investment = await Investment.findById(req.params.id);

        if (!investment) {
            return res.status(404).json({ message: 'Investment not found' });
        }

        // Ensure user owns this investment
        if (investment.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this investment' });
        }

        res.json(investment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update investment (only status can be changed)
// @route   PUT /api/investments/:id
// @access  Private
const updateInvestment = async (req, res) => {
    try {
        const { status } = req.body;
        const investment = await Investment.findById(req.params.id);

        if (!investment) {
            return res.status(404).json({ message: 'Investment not found' });
        }

        // Ensure user owns this investment
        if (investment.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this investment' });
        }

        // Only allow status updates (active -> cancelled)
        if (status && ['active', 'completed', 'cancelled'].includes(status)) {
            investment.status = status;
        }

        const updatedInvestment = await investment.save();
        res.json(updatedInvestment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cancel/Delete investment (only if active and no ROI claimed yet)
// @route   DELETE /api/investments/:id
// @access  Private
const deleteInvestment = async (req, res) => {
    try {
        const investment = await Investment.findById(req.params.id);

        if (!investment) {
            return res.status(404).json({ message: 'Investment not found' });
        }

        // Ensure user owns this investment
        if (investment.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this investment' });
        }

        // Check if any ROI has been credited
        const roiCount = await ROIHistory.countDocuments({ investmentId: investment._id });

        if (roiCount > 0) {
            return res.status(400).json({
                message: 'Cannot delete investment with ROI history. You can cancel it instead.'
            });
        }

        // Refund the amount to user
        const user = await User.findById(req.user._id);
        user.balance += investment.amount;
        await user.save();

        // Delete the investment
        await Investment.findByIdAndDelete(req.params.id);

        res.json({ message: 'Investment deleted and amount refunded', refundedAmount: investment.amount });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createInvestment,
    getMyInvestments,
    getInvestmentById,
    updateInvestment,
    deleteInvestment
};
