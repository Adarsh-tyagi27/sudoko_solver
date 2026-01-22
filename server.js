require('dotenv').config();
const app = require('./src/app');
// const pool = require('./src/config/db'); // Import DB connection to verify it

const PORT = process.env.PORT || 3000;

// Start Server
app.listen(PORT, () => {
    console.log(`\nServer running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
});
