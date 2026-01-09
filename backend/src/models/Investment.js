const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    plan: {
        type: String, // e.g., 'Basic', 'Standard', 'Premium'
        required: true, // You might want to make this an Enum if plans are fixed
    },
    dailyRoiPercentage: {
        type: Number,
        required: true, // e.g., 1.5 for 1.5%
    },
    startDate: {
        type: Date,
        default: Date.now,
    },
    endDate: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'cancelled'],
        default: 'active',
    }
}, {
    timestamps: true
});

const Investment = mongoose.model('Investment', investmentSchema);
module.exports = Investment;
