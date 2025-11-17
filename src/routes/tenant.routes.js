const express = require('express');
const router = express.Router();
const { getSlowDashboard } = require('../controllers/tenantController');
const { getOptimizedDashboard, clearTenantCache } = require('../controllers/optimizedTenantController');
const { cacheMiddleware } = require('../middleware/cacheMiddleware');
const User = require('../models/User');
const Activity = require('../models/Activity');

// Unoptimized endpoint (for comparison)
router.get('/:id/dashboard/slow', getSlowDashboard);

// Optimized endpoint
router.get('/:id/dashboard', getOptimizedDashboard);

// Clear cache for specific tenant
router.post('/:id/cache/clear', clearTenantCache);

// Get tenant users with pagination
router.get('/:id/users', cacheMiddleware('tenant-users', 60), async (req, res) => {
    const { id: tenantId } = req.params;
    const { page = 1, limit = 20, status = 'all' } = req.query;

    try {
        const query = { tenant_id: tenantId };
        if (status !== 'all') {
            query.status = status;
        }

        const users = await User.find(query)
            .populate('role', 'name permissions')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort('-created_at')
            .lean();

        const total = await User.countDocuments(query);

        res.json({
            users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get tenant activities with pagination
router.get('/:id/activities', cacheMiddleware('tenant-activities', 30), async (req, res) => {
    const { id: tenantId } = req.params;
    const { page = 1, limit = 50, type } = req.query;

    try {
        const query = { tenant_id: tenantId };
        if (type) {
            query.type = type;
        }

        const activities = await Activity.find(query)
            .populate('user', 'name email avatar')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort('-created_at')
            .lean();

        const total = await Activity.countDocuments(query);

        res.json({
            activities,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;