const User = require('../models/User');
const ReferralIncome = require('../models/ReferralIncome');

// Configure Referral Percentages by Level
const REFERRAL_LEVELS = [5, 3, 1]; // Level 1: 5%, Level 2: 3%, Level 3: 1%

const distributeReferralCommissions = async (investorId, amount) => {
    try {
        let currentUser = await User.findById(investorId);
        let level = 1;

        // Traverse up the referral tree
        while (currentUser && currentUser.referredBy && level <= REFERRAL_LEVELS.length) {
            const uplineUser = await User.findById(currentUser.referredBy);

            if (!uplineUser) break;

            const percentage = REFERRAL_LEVELS[level - 1];
            const commission = (amount * percentage) / 100;

            if (commission > 0) {
                // 1. Update Upline Balance and Earnings
                uplineUser.balance += commission;
                uplineUser.totalEarnings += commission;
                await uplineUser.save();

                // 2. Record Transaction
                await ReferralIncome.create({
                    fromUser: investorId,
                    toUser: uplineUser._id,
                    level: level,
                    commission: commission,
                    date: new Date()
                });

                console.log(`Level ${level} Commission: ${commission} credited to ${uplineUser.name} from ${investorId}`);
            }

            // Move up
            currentUser = uplineUser;
            level++;
        }
    } catch (error) {
        console.error('Error distributing referral commissions:', error);
        // Don't block the main flow if referral fails, but log it
    }
};

module.exports = { distributeReferralCommissions };
