const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:3000/api';
// We will target the product with strict stock (id: 1, stock: 5)
const PRODUCT_ID = 1;
const TOTAL_REQUESTS = 20;

async function runConcurrencyTest() {
    console.log(`\nStarting Concurrency Test: ${TOTAL_REQUESTS} users trying to buy 1 item each.`);
    console.log(`   Target Product ID: ${PRODUCT_ID} (Initial Stock should be 5)`);

    const requests = [];

    // Create an array of promises (requests)
    for (let i = 0; i < TOTAL_REQUESTS; i++) {
        requests.push(
            axios.post(`${API_URL}/orders`, {
                userId: 1, // Assuming user 1 exists
                items: [{ productId: PRODUCT_ID, quantity: 1 }]
            })
                .then(res => ({ status: 'fulfilled', data: res.data }))
                .catch(err => ({ status: 'rejected', error: err.response?.data?.error || err.message }))
        );
    }

    console.log('Firing all requests simultaneously...');

    // Wait for all to finish
    const results = await Promise.all(requests);

    // Analyze results
    const successes = results.filter(r => r.status === 'fulfilled');
    const failures = results.filter(r => r.status === 'rejected');

    console.log('\nTest Results:');
    console.log(`   Successful Orders: ${successes.length}`);
    console.log(`   Failed Orders:     ${failures.length}`);

    if (successes.length === 5) {
        console.log('\nSUCCESS! The system prevented overselling.');
    } else if (successes.length > 5) {
        console.log('\nFAILURE! You sold more items than you had in stock. Race condition detected.');
    } else {
        console.log('\nOdd result. Maybe stock was different seamlessly?');
    }
}

// We need to wait for the server to be ready, but for this script we assume it is.
runConcurrencyTest();
