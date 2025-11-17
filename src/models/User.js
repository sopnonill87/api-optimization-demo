const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    tenant_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    avatar: String,
    role: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Role'
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'pending'],
        default: 'active'
    },
    last_active: {
        type: Date,
        default: Date.now
    },
    preferences: {
        type: Map,
        of: String
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

// Compound indexes for common queries
userSchema.index({ tenant_id: 1, status: 1, created_at: -1 });
userSchema.index({ tenant_id: 1, last_active: -1 });
userSchema.index({ email: 1, tenant_id: 1 }, { unique: true });

// Virtual for full info
userSchema.virtual('fullInfo').get(function () {
    return `${this.name} (${this.email})`;
});

// Method to check if user is active
userSchema.methods.isActive = function () {
    return this.status === 'active';
};

// Static method for active users
userSchema.statics.findActive = function (tenant_id) {
    return this.find({ tenant_id, status: 'active' });
};

module.exports = mongoose.model('User', userSchema);