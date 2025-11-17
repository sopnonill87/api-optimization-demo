const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    tenant_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true,
        unique: true
    },
    plan: {
        type: String,
        enum: ['free', 'starter', 'professional', 'enterprise'],
        default: 'free'
    },
    status: {
        type: String,
        enum: ['active', 'cancelled', 'expired', 'trial'],
        default: 'trial'
    },
    features: {
        max_users: { type: Number, default: 5 },
        max_storage: { type: Number, default: 1024 }, // MB
        api_calls: { type: Number, default: 1000 },
        custom_domain: { type: Boolean, default: false },
        priority_support: { type: Boolean, default: false }
    },
    billing: {
        amount: Number,
        currency: { type: String, default: 'USD' },
        interval: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' }
    },
    trial_ends_at: Date,
    expires_at: Date,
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
subscriptionSchema.index({ tenant_id: 1 });
subscriptionSchema.index({ status: 1, expires_at: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);