const mongoose = require('mongoose');

const createIndexes = async () => {
    console.log('Creating database indexes...');

    const db = mongoose.connection.db;

    // User indexes
    await db.collection('users').createIndexes([
        { key: { tenant_id: 1, status: 1, created_at: -1 } },
        { key: { tenant_id: 1, last_active: -1 } },
        { key: { email: 1, tenant_id: 1 }, unique: true }
    ]);

    // Activity indexes
    await db.collection('activities').createIndexes([
        { key: { tenant_id: 1, created_at: -1 } },
        { key: { tenant_id: 1, type: 1, created_at: -1 } },
        { key: { user: 1, created_at: -1 } }
    ]);

    // Tenant indexes
    await db.collection('tenants').createIndexes([
        { key: { domain: 1 }, unique: true },
        { key: { status: 1, created_at: -1 } }
    ]);

    // Subscription indexes
    await db.collection('subscriptions').createIndexes([
        { key: { tenant_id: 1 }, unique: true },
        { key: { status: 1, expires_at: 1 } }
    ]);

    console.log('✅ Indexes created successfully');
};

module.exports = { createIndexes };