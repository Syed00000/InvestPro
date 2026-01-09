const mongoose = require('mongoose');

const roiHistorySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    investmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Investment',
        required: true,
    },
    date: {
        type: Date,
        required: true,
        // Ensure we only have one ROI entry per investment per day
    },
    roiAmount: {
        type: Number,
        required: true,
    },
    isCredited: {
        type: Boolean,
        default: false, // Flag to ensure idempotency if script re-runs
    }
}, {
    timestamps: true
});

// Composite index to prevent duplicate ROI for the same investment on the same day (simplified)
// Note: Date queries can be tricky, often better to store just the date 'YYYY-MM-DD' string for this specific uniqueness check
// or normalize the date to midnight.
roiHistorySchema.index({ investmentId: 1, date: 1 }, { unique: true });

const ROIHistory = mongoose.model('ROIHistory', roiHistorySchema);
module.exports = ROIHistory;
