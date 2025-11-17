const redis = require('redis');
const { promisify } = require('util');

let client;
let getAsync;
let setAsync;
let delAsync;
let existsAsync;
let keysAsync;
let flushAsync;

const initRedis = async () => {
    return new Promise((resolve, reject) => {
        client = redis.createClient({
            host: process.env.REDIS_HOST || 'localhost',
            port: process.env.REDIS_PORT || 6379,
            password: process.env.REDIS_PASSWORD || undefined,
            db: process.env.REDIS_DB || 0,
            retry_strategy: (options) => {
                if (options.error && options.error.code === 'ECONNREFUSED') {
                    return new Error('Redis connection refused');
                }
                if (options.total_retry_time > 1000 * 60 * 60) {
                    return new Error('Redis retry time exhausted');
                }
                if (options.attempt > 10) {
                    return undefined;
                }
                return Math.min(options.attempt * 100, 3000);
            }
        });

        // Promisify Redis methods
        getAsync = promisify(client.get).bind(client);
        setAsync = promisify(client.setex).bind(client);
        delAsync = promisify(client.del).bind(client);
        existsAsync = promisify(client.exists).bind(client);
        keysAsync = promisify(client.keys).bind(client);
        flushAsync = promisify(client.flushdb).bind(client);

        client.on('connect', () => {
            console.log('Redis client connected');
            resolve(client);
        });

        client.on('error', (err) => {
            console.error('Redis error:', err);
            reject(err);
        });
    });
};

const getRedisClient = () => client;

module.exports = {
    initRedis,
    getRedisClient,
    getAsync,
    setAsync,
    delAsync,
    existsAsync,
    keysAsync,
    flushAsync
};