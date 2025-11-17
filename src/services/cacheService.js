const { getAsync, setAsync, delAsync, updateCacheMetrics } = require('../config/redis');

const getCachedData = async (key) => {
    try {
        const data = await getAsync(key);
        if (data) {
            updateCacheMetrics(true); // Cache hit
            return JSON.parse(data);
        }
        updateCacheMetrics(false); // Cache miss
        return null;
    } catch (error) {
        console.error('Cache get error:', error);
        return null;
    }
};

const setCachedData = async (key, data, ttl = 300) => {
    try {
        const serialized = JSON.stringify(data);
        await setAsync(key, ttl, serialized);
        return true;
    } catch (error) {
        console.error('Cache set error:', error);
        return false;
    }
};

const invalidateCache = async (key) => {
    try {
        await delAsync(key);
        return true;
    } catch (error) {
        console.error('Cache delete error:', error);
        return false;
    }
};

const invalidatePattern = async (pattern) => {
    try {
        const { keysAsync, delAsync } = require('../config/redis');
        const keys = await keysAsync(pattern);
        if (keys.length > 0) {
            await Promise.all(keys.map(key => delAsync(key)));
        }
        return keys.length;
    } catch (error) {
        console.error('Cache pattern delete error:', error);
        return 0;
    }
};

module.exports = {
    getCachedData,
    setCachedData,
    invalidateCache,
    invalidatePattern
};