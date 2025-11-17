// UNOPTIMIZED VERSION - For comparison
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const Role = require('../models/Role');
const Activity = require('../models/Activity');
const Subscription = require('../models/Subscription');

// Intentionally slow version to demonstrate the problem
const getSlowDashboard = async (req, res) => {
    const startTime = Date.now();
    const { id: tenantId } = req.params;

    try {
        // Sequential queries (bad practice)
        const tenant = await Tenant.findById(tenantId);
        if (!tenant) {
            return res.status(404).json({ error: 'Tenant not found' });
        }

        // N+1 query problem - fetch users
        const users = await User.find({ tenant_id: tenantId });

        // For each user, fetch their role separately (N+1 problem)
        for (let i = 0; i < users.length; i++) {
            if (users[i].role) {
                users[i] = users[i].toObject();
                users[i].role = await Role.findById(users[i].role);
            }
        }

        // Fetch subscription separately
        const subscription = await Subscription.findOne({ tenant_id: tenantId });

        // Fetch activities
        const activities = await Activity.find({ tenant_id: tenantId })
            .sort('-created_at')
            .limit(50);

        // For each activity, fetch the user separately (another N+1)
        for (let i = 0; i < activities.length; i++) {
            activities[i] = activities[i].toObject();
            activities[i].user = await User.findById(activities[i].user);
        }

        // Calculate statistics with separate queries
        const statistics = {
            total_users: await User.countDocuments({ tenant_id: tenantId }),
            active_users: await User.countDocuments({
                tenant_id: tenantId,
                status: 'active'
            }),
            inactive_users: await User.countDocuments({
                tenant_id: tenantId,
                status: 'inactive'
            }),
            total_activities: await Activity.countDocuments({ tenant_id: tenantId }),
            activities_today: await Activity.countDocuments({
                tenant_id: tenantId,
                created_at: { $gte: new Date().setHours(0, 0, 0, 0) }
            }),
            activities_this_week: await Activity.countDocuments({
                tenant_id: tenantId,
                created_at: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
            })
        };

        const dashboard = {
            tenant: tenant.toObject(),
            subscription: subscription ? subscription.toObject() : null,
            users: users,
            activities: activities,
            statistics,
            _metadata: {
                generated_at: new Date(),
                query_count: req.queryCount || 'Not tracked'
            }
        };

        res.json({
            ...dashboard,
            _cache: false,
            _responseTime: Date.now() - startTime
        });

    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({
            error: 'Failed to fetch dashboard',
            message: error.message
        });
    }
};

module.exports = {
    getSlowDashboard
};