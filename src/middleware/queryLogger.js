const queryLogger = (req, res, next) => {
    if (process.env.LOG_QUERIES !== 'true') {
        return next();
    }

    let queryCount = 0;
    const queries = [];
    const startTime = Date.now();

    // Store original mongoose exec function
    const mongoose = require('mongoose');
    const originalExec = mongoose.Query.prototype.exec;

    // Override exec to count queries
    mongoose.Query.prototype.exec = async function () {
        queryCount++;
        const queryStart = Date.now();

        const result = await originalExec.apply(this, arguments);

        const queryTime = Date.now() - queryStart;
        const queryInfo = {
            collection: this.mongooseCollection.name,
            operation: this.op,
            time: queryTime,
            timestamp: new Date().toISOString()
        };

        queries.push(queryInfo);

        if (process.env.NODE_ENV === 'development') {
            console.log(`[QUERY #${queryCount}] ${queryInfo.collection}.${queryInfo.operation} - ${queryTime}ms`);
        }

        return result;
    };

    // Restore original function after response
    res.on('finish', () => {
        mongoose.Query.prototype.exec = originalExec;

        const totalTime = Date.now() - startTime;
        console.log(`[PERF] ${req.method} ${req.path} - ${totalTime}ms (${queryCount} queries)`);

        if (queryCount > 10) {
            console.warn(`⚠️  High query count detected: ${queryCount} queries`);
        }
    });

    req.queryCount = queryCount;
    req.queries = queries;

    next();
};

module.exports = { queryLogger };