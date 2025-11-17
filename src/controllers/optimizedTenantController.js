const Tenant = require('../models/Tenant');
const User = require('../models/User');
const Activity = require('../models/Activity');
const Subscription = require('../models/Subscription');
const { getCachedData, setCachedData, invalidateCache } = require('../services/cacheService');
const { calculateStatistics } = require('../services/statisticsService');

// OPTIMIZED VERSION
const getOptimizedDashboard = async (req, res) => {
    const startTime = Date.now();
    const { id: tenantId } = req.params;
    const { nocache } = req.query;

    try {
        // Check cache first (unless nocache is specified)
        if (!nocache && process.env.ENABLE_CACHE === 'true') {
            const cached = await getCachedData(`dashboard:${tenantId}`);
            if (cached) {
                return res.json({
                    ...cached,
                    _cache: true,
                    _responseTime: Date.now() - startTime
                });
            }
        }

        // Parallel execution with optimized queries
        const [tenant, users, activities, subscription, statistics] = await Promise.all([
            // Tenant with selected fields only
            Tenant.findById(tenantId)
                .select('-__v -settings')
                .lean(),

            // Users with populated roles, limited fields
            User.find({ tenant_id: tenantId, status: 'active' })
                .select('name email avatar role status last_active')
                .populate({
                    path: 'role',
                    select: 'name permissions'
                })
                .sort('-last_active')
                .limit(20)
                .lean(),

            // Activities with populated user info
            Activity.find({ tenant_id: tenantId })
                .select('type description created_at user')
                .populate({
                    path: 'user',
                    select: 'name email avatar'
                })
                .sort('-created_at')
                .limit(50)
                .lean(),

            // Subscription data
            Subscription.findOne({ tenant_id: tenantId })
                .select('plan status features expires_at')
                .lean(),

            // Statistics (cached separately)
            calculateStatistics(tenantId)
        ]);

        if (!tenant) {
            return res.status(404).json({ error: 'Tenant not found' });
        }

        const dashboard = {
            tenant: {
                ...tenant,
                subscription
            },
            users,
            activities,
            statistics,
            _metadata: {
                generated_at: new Date(),
                user_count: users.length,
                activity_count: activities.length
            }
        };

        // Cache the result
        if (process.env.ENABLE_CACHE === 'true') {
            await setCachedData(`dashboard:${tenantId}`, dashboard, 300); // 5 minutes
        }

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

// Clear cache for a tenant
const clearTenantCache = async (req, res) => {
    const { id: tenantId } = req.params;

    try {
        await invalidateCache(`dashboard:${tenantId}`);
        await invalidateCache(`stats:${tenantId}`);

        res.json({
            message: 'Cache cleared successfully',
            tenant_id: tenantId
        });
    } catch (error) {
        res.status(500).json({
            error: 'Failed to clear cache',
            message: error.message
        });
    }
};

module.exports = {
    getOptimizedDashboard,
    clearTenantCache
};