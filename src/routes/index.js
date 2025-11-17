const express = require('express');
const router = express.Router();
const tenantRoutes = require('./tenant.routes');
const { getMetrics } = require('../middleware/performanceMonitor');

// Health check
router.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date(),
        uptime: process.uptime()
    });
});

// Metrics endpoint
router.get('/metrics', getMetrics);

// Tenant routes
router.use('/tenants', tenantRoutes);

// Cache management
router.post('/cache/clear', async (req, res) => {
    const { flushAsync } = require('../config/redis');
    try {
        await flushAsync();
        res.json({ message: 'Cache cleared successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to clear cache' });
    }
});

module.exports = router;