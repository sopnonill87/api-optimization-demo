const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    domain: {
        type: String,
        unique: true,
        lowercase: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'suspended'],
        default: 'active'
    },
    subscription: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscription'
    },
    settings: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: {}
    },
    metadata: {
        total_users: { type: Number, default: 0 },
        total_storage: { type: Number, default: 0 },
        last_activity: Date
    },
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
});

// Indexes
tenantSchema.index({ status: 1, created_at: -1 });
tenantSchema.index({ domain: 1 });
tenantSchema.index({ 'metadata.last_activity': -1 });

// Virtual for user count
tenantSchema.virtual('userCount', {
    ref: 'User',
    localField: '_id',
    foreignField: 'tenant_id',
    count: true
});

// Update timestamp on save
tenantSchema.pre('save', function (next) {
    this.updated_at = Date.now();
    next();
});

module.exports = mongoose.model('Tenant', tenantSchema);