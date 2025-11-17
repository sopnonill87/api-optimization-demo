const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: String,
    permissions: [{
        type: String,
        enum: ['read', 'write', 'delete', 'admin']
    }],
    is_system: {
        type: Boolean,
        default: false
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

// Index for lookups
roleSchema.index({ name: 1 });
roleSchema.index({ permissions: 1 });

module.exports = mongoose.model('Role', roleSchema);