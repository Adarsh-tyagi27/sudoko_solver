const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function setup() {
    const adminClient = new Client({
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: 'postgres', // Connect to default DB to create new one
        password: process.env.DB_PASSWORD || 'password',
        port: process.env.DB_PORT || 5432,
    });

    try {
        console.log('Connecting to default postgres database...');
        await adminClient.connect();

        // Check if db exists
        const res = await adminClient.query("SELECT 1 FROM pg_database WHERE datname = 'ecommerce_db'");

        if (res.rowCount === 0) {
            console.log('Creating database ecommerce_db...');
            await adminClient.query('CREATE DATABASE ecommerce_db');
        } else {
            console.log('Database ecommerce_db already exists.');
        }

        await adminClient.end();

        // Now run the schema init
        console.log('Running schema initialization...');

        // We can't reuse the previous init.js easily because it uses the pool from config which might be cached or failed
        // So we'll just run a new client here connected to the new DB
        const dbClient = new Client({
            user: process.env.DB_USER || 'postgres',
            host: process.env.DB_HOST || 'localhost',
            database: 'ecommerce_db',
            password: process.env.DB_PASSWORD || 'password',
            port: process.env.DB_PORT || 5432,
        });

        await dbClient.connect();

        const schemaPath = path.join(__dirname, '../src/database/schema.sql');
        const sql = fs.readFileSync(schemaPath, 'utf8');

        await dbClient.query(sql);
        console.log('Tables created and data seeded successfully!');
        await dbClient.end();

    } catch (err) {
        console.error('Setup failed:', err.message);
        if (err.message.includes('password authentication failed')) {
            console.error('   Hint: Check your .env file or the password you set during installation.');
        }
    }
}

// Load env vars just in case
require('dotenv').config({ path: path.join(__dirname, '../.env') });
setup();
