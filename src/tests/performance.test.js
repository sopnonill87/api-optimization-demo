const axios = require('axios');
const Table = require('cli-table3');

const BASE_URL = process.env.API_URL || 'http://localhost:3000/api/v1';

const runPerformanceTest = async () => {
    console.log('🚀 Running Performance Tests...\n');

    // Get a tenant ID (you should replace with actual ID from your seed data)
    const tenantId = process.argv[2] || '1';

    const tests = [
        {
            name: 'Unoptimized Dashboard',
            url: `${BASE_URL}/tenants/${tenantId}/dashboard/slow`,
            runs: 5
        },
        {
            name: 'Optimized Dashboard',
            url: `${BASE_URL}/tenants/${tenantId}/dashboard`,
            runs: 5
        },
        {
            name: 'Optimized Dashboard (Cached)',
            url: `${BASE_URL}/tenants/${tenantId}/dashboard`,
            runs: 5
        }
    ];

    const results = [];

    for (const test of tests) {
        console.log(`Testing: ${test.name}`);
        const times = [];

        for (let i = 0; i < test.runs; i++) {
            const start = Date.now();
            try {
                const response = await axios.get(test.url);
                const duration = Date.now() - start;
                times.push(duration);

                // Clear cache after first optimized run to test cache
                if (test.name === 'Optimized Dashboard' && i === 0) {
                    await axios.post(`${BASE_URL}/tenants/${tenantId}/cache/clear`);
                }
            } catch (error) {
                console.error(`Error: ${error.message}`);
                times.push(-1);
            }
        }

        const validTimes = times.filter(t => t > 0);
        const avg = validTimes.reduce((a, b) => a + b, 0) / validTimes.length;
        const min = Math.min(...validTimes);
        const max = Math.max(...validTimes);

        results.push({
            name: test.name,
            avg: Math.round(avg),
            min,
            max,
            runs: test.runs
        });
    }

    // Display results in table
    const table = new Table({
        head: ['Test', 'Avg (ms)', 'Min (ms)', 'Max (ms)', 'Runs'],
        colWidths: [30, 12, 12, 12, 8]
    });

    results.forEach(r => {
        table.push([r.name, r.avg, r.min, r.max, r.runs]);
    });

    console.log('\n📊 Performance Test Results:');
    console.log(table.toString());

    // Calculate improvement
    const unoptimized = results.find(r => r.name.includes('Unoptimized'));
    const optimized = results.find(r => r.name.includes('Optimized Dashboard') && !r.name.includes('Cached'));
    const cached = results.find(r => r.name.includes('Cached'));

    if (unoptimized && optimized) {
        const improvement = ((unoptimized.avg - optimized.avg) / unoptimized.avg * 100).toFixed(1);
        console.log(`\n✨ Performance Improvement: ${improvement}%`);
    }

    if (optimized && cached) {
        const cacheImprovement = ((optimized.avg - cached.avg) / optimized.avg * 100).toFixed(1);
        console.log(`🚀 Cache Improvement: ${cacheImprovement}%`);
    }
};

// Run the test
runPerformanceTest().catch(console.error);