const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

const initDb = async () => {
    try {
        const schemaPath = path.join(__dirname, 'schema.sql');
        const sql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Initializing Database...');
        await pool.query(sql);
        console.log('Database tables created and seeded successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error initializing database:', err.message);
        process.exit(1);
    }
};

initDb();
