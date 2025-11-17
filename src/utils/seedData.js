const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
require('dotenv').config();

const Tenant = require('../models/Tenant');
const User = require('../models/User');
const Role = require('../models/Role');
const Activity = require('../models/Activity');
const Subscription = require('../models/Subscription');

const { connectDB } = require('../config/database');
const { createIndexes } = require('./dbIndexes');

const seedDatabase = async () => {
    try {
        console.log('🌱 Starting database seeding...');

        // Connect to database
        await connectDB();

        // Clear existing data
        console.log('Clearing existing data...');
        await Promise.all([
            Tenant.deleteMany({}),
            User.deleteMany({}),
            Role.deleteMany({}),
            Activity.deleteMany({}),
            Subscription.deleteMany({})
        ]);

        // Create roles
        console.log('Creating roles...');
        const roles = await Role.insertMany([
            {
                name: 'admin',
                permissions: ['read', 'write', 'delete', 'admin'],
                is_system: true
            },
            {
                name: 'manager',
                permissions: ['read', 'write', 'delete'],
                is_system: true
            },
            {
                name: 'user',
                permissions: ['read', 'write'],
                is_system: true
            },
            {
                name: 'viewer',
                permissions: ['read'],
                is_system: true
            }
        ]);

        // Create tenants
        console.log('Creating tenants...');
        const tenants = [];
        for (let i = 0; i < 5; i++) {
            const tenant = await Tenant.create({
                name: faker.company.name(),
                domain: faker.internet.domainName(),
                status: faker.helpers.arrayElement(['active', 'inactive', 'suspended']),
                metadata: {
                    total_users: 0,
                    total_storage: faker.number.int({ min: 100, max: 10000 }),
                    last_activity: faker.date.recent()
                }
            });
            tenants.push(tenant);
        }

        // Create subscriptions
        console.log('Creating subscriptions...');
        for (const tenant of tenants) {
            await Subscription.create({
                tenant_id: tenant._id,
                plan: faker.helpers.arrayElement(['free', 'starter', 'professional', 'enterprise']),
                status: faker.helpers.arrayElement(['active', 'trial', 'cancelled']),
                features: {
                    max_users: faker.number.int({ min: 5, max: 1000 }),
                    max_storage: faker.number.int({ min: 1024, max: 102400 }),
                    api_calls: faker.number.int({ min: 1000, max: 1000000 }),
                    custom_domain: faker.datatype.boolean(),
                    priority_support: faker.datatype.boolean()
                },
                expires_at: faker.date.future()
            });
        }

        // Create users for each tenant
        console.log('Creating users...');
        const allUsers = [];
        for (const tenant of tenants) {
            const userCount = faker.number.int({ min: 20, max: 100 });
            const users = [];

            for (let i = 0; i < userCount; i++) {
                const user = await User.create({
                    tenant_id: tenant._id,
                    name: faker.person.fullName(),
                    email: faker.internet.email(),
                    avatar: faker.image.avatar(),
                    role: faker.helpers.arrayElement(roles)._id,
                    status: faker.helpers.arrayElement(['active', 'inactive', 'pending']),
                    last_active: faker.date.recent()
                });
                users.push(user);
                allUsers.push(user);
            }

            // Update tenant metadata
            tenant.metadata.total_users = users.length;
            await tenant.save();

            // Create activities for each tenant
            console.log(`Creating activities for tenant: ${tenant.name}`);
            const activityCount = faker.number.int({ min: 50, max: 200 });

            for (let i = 0; i < activityCount; i++) {
                await Activity.create({
                    tenant_id: tenant._id,
                    user: faker.helpers.arrayElement(users)._id,
                    type: faker.helpers.arrayElement(['login', 'logout', 'create', 'update', 'delete', 'view']),
                    description: faker.lorem.sentence(),
                    metadata: {
                        browser: faker.helpers.arrayElement(['Chrome', 'Firefox', 'Safari', 'Edge']),
                        os: faker.helpers.arrayElement(['Windows', 'Mac', 'Linux', 'iOS', 'Android'])
                    },
                    ip_address: faker.internet.ip(),
                    user_agent: faker.internet.userAgent(),
                    created_at: faker.date.recent({ days: 30 })
                });
            }
        }

        // Create indexes
        await createIndexes();

        console.log('✅ Database seeded successfully!');
        console.log(`Created: ${tenants.length} tenants, ${allUsers.length} users, ${roles.length} roles`);

        // Display sample tenant IDs for testing
        console.log('\n📋 Sample Tenant IDs for testing:');
        tenants.slice(0, 3).forEach(tenant => {
            console.log(`  - ${tenant._id} (${tenant.name})`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

// Run seeding
seedDatabase();