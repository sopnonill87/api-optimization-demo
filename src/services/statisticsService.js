const User = require('../models/User');
const Activity = require('../models/Activity');
const { getCachedData, setCachedData } = require('./cacheService');

const calculateStatistics = async (tenantId) => {
    // Try cache first
    const cacheKey = `stats:${tenantId}`;
    const cached = await getCachedData(cacheKey);

    if (cached) {
        return cached;
    }

    // Calculate statistics using aggregation pipeline (more efficient)
    const [userStats, activityStats] = await Promise.all([
        // User statistics
        User.aggregate([
            { $match: { tenant_id: tenantId } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]),

        // Activity statistics
        Activity.aggregate([
            { $match: { tenant_id: tenantId } },
            {
                $facet: {
                    total: [{ $count: 'count' }],
                    today: [
                        {
                            $match: {
                                created_at: { $gte: new Date().setHours(0, 0, 0, 0) }
                            }
                        },
                        { $count: 'count' }
                    ],
                    thisWeek: [
                        {
                            $match: {
                                created_at: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
                            }
                        },
                        { $count: 'count' }
                    ],
                    byType: [
                        {
                            $group: {
                                _id: '$type',
                                count: { $sum: 1 }
                            }
                        }
                    ]
                }
            }
        ])
    ]);

    // Process results
    const stats = {
        users: {
            total: userStats.reduce((sum, s) => sum + s.count, 0),
            active: userStats.find(s => s._id === 'active')?.count || 0,
            inactive: userStats.find(s => s._id === 'inactive')?.count || 0,
            pending: userStats.find(s => s._id === 'pending')?.count || 0
        },
        activities: {
            total: activityStats[0]?.total[0]?.count || 0,
            today: activityStats[0]?.today[0]?.count || 0,
            this_week: activityStats[0]?.thisWeek[0]?.count || 0,
            by_type: activityStats[0]?.byType || []
        }
    };

    // Cache for 5 minutes
    await setCachedData(cacheKey, stats, 300);

    return stats;
};

module.exports = { calculateStatistics };