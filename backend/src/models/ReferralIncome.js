const mongoose = require('mongoose');

const referralIncomeSchema = new mongoose.Schema({
    toUser: { // The user receiving the commission
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    fromUser: { // The user who made the investment/trigger
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    level: {
        type: Number, // 1, 2, 3 etc.
        required: true,
    },
    commission: {
        type: Number, // Amount earned
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    }
}, {
    timestamps: true
});

const ReferralIncome = mongoose.model('ReferralIncome', referralIncomeSchema);
module.exports = ReferralIncome;
