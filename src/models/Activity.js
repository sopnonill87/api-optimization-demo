const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    tenant_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true,
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['login', 'logout', 'create', 'update', 'delete', 'view']
    },
    description: {
        type: String,
        required: true
    },
    metadata: {
        type: Map,
        of: mongoose.Schema.Types.Mixed
    },
    ip_address: String,
    user_agent: String,
    created_at: {
        type: Date,
        default: Date.now,
        index: true
    }
});

// Compound indexes for efficient queries
activitySchema.index({ tenant_id: 1, created_at: -1 });
activitySchema.index({ tenant_id: 1, type: 1, created_at: -1 });
activitySchema.index({ user: 1, created_at: -1 });

// Static method to get recent activities
activitySchema.statics.getRecent = function (tenant_id, limit = 50) {
    return this.find({ tenant_id })
        .sort('-created_at')
        .limit(limit)
        .populate('user', 'name email avatar');
};

module.exports = mongoose.model('Activity', activitySchema);