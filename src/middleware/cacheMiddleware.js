const { getCachedData, setCachedData } = require('../services/cacheService');

const cacheMiddleware = (keyPrefix, ttl = 300) => {
    return async (req, res, next) => {
        if (process.env.ENABLE_CACHE !== 'true') {
            return next();
        }

        // Skip cache for non-GET requests
        if (req.method !== 'GET') {
            return next();
        }

        // Skip if nocache query param is present
        if (req.query.nocache) {
            return next();
        }

        const cacheKey = `${keyPrefix}:${req.params.id || req.path}`;

        try {
            const cachedData = await getCachedData(cacheKey);

            if (cachedData) {
                console.log(`[CACHE] HIT ${cacheKey}`);
                return res.json({
                    ...cachedData,
                    _cache: true
                });
            }

            console.log(`[CACHE] MISS ${cacheKey}`);

            // Store original json method
            const originalJson = res.json;

            // Override json method to cache the response
            res.json = function (data) {
                setCachedData(cacheKey, data, ttl).catch(err => {
                    console.error('Cache set error:', err);
                });

                // Call original json method
                return originalJson.call(this, data);
            };

            next();
        } catch (error) {
            console.error('Cache middleware error:', error);
            next();
        }
    };
};

module.exports = { cacheMiddleware };