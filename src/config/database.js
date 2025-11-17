const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const options = {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            maxPoolSize: parseInt(process.env.MAX_POOL_SIZE) || 10,
        };

        await mongoose.connect(process.env.MONGODB_URI, options);

        // Enable query logging in development
        if (process.env.LOG_QUERIES === 'true') {
            mongoose.set('debug', (collectionName, method, query, doc) => {
                console.log(`[QUERY] ${collectionName}.${method}`, JSON.stringify(query));
            });
        }

        // Connection events
        mongoose.connection.on('error', (err) => {
            console.error('MongoDB connection error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('MongoDB disconnected');
        });

        return mongoose.connection;
    } catch (error) {
        console.error('MongoDB connection failed:', error);
        throw error;
    }
};

module.exports = { connectDB, mongoose };