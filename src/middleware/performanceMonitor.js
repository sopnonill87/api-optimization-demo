const performanceMetrics = {
    requests: [],
    queries: [],
    cache: {
        hits: 0,
        misses: 0
    }
};

const performanceMonitor = (req, res, next) => {
    const startTime = Date.now();

    // Track response time
    res.on('finish', () => {
        const duration = Date.now() - startTime;

        performanceMetrics.requests.push({
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            duration,
            timestamp: new Date()
        });

        // Keep only last 1000 requests
        if (performanceMetrics.requests.length > 1000) {
            performanceMetrics.requests.shift();
        }

        // Log slow requests
        if (duration > 1000) {
            console.warn(`⚠️  Slow request: ${req.method} ${req.path} took ${duration}ms`);
        }
    });

    next();
};

// Get metrics endpoint
const getMetrics = (req, res) => {
    const requests = performanceMetrics.requests;
    const recentRequests = requests.slice(-100);

    const avgResponseTime = recentRequests.reduce((sum, r) => sum + r.duration, 0) / recentRequests.length || 0;
    const p95ResponseTime = recentRequests
        .map(r => r.duration)
        .sort((a, b) => a - b)[Math.floor(recentRequests.length * 0.95)] || 0;

    res.json({
        summary: {
            total_requests: requests.length,
            average_response_time: Math.round(avgResponseTime),
            p95_response_time: p95ResponseTime,
            cache_hit_rate: performanceMetrics.cache.hits + performanceMetrics.cache.misses > 0
                ? `${((performanceMetrics.cache.hits / (performanceMetrics.cache.hits + performanceMetrics.cache.misses)) * 100).toFixed(1)}%`
                : '0%'
        },
        cache: performanceMetrics.cache,
        recent_requests: recentRequests.slice(-10),
        slow_requests: requests.filter(r => r.duration > 1000).slice(-10)
    });
};

// Update cache metrics
const updateCacheMetrics = (hit) => {
    if (hit) {
        performanceMetrics.cache.hits++;
    } else {
        performanceMetrics.cache.misses++;
    }
};

module.exports = {
    performanceMonitor,
    getMetrics,
    updateCacheMetrics
};