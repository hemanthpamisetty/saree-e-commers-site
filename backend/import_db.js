const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function importDatabase() {
    console.log('Starting database import...');
    
    try {
        // Create a connection with multipleStatements enabled
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'Hemu@123',
            multipleStatements: true // VERY IMPORTANT for running .sql files
        });

        console.log('Connected to MySQL server.');

        // Read the SQL file
        const sqlFilePath = path.join(__dirname, '..', 'database', 'saree_store.sql');
        const sqlScript = fs.readFileSync(sqlFilePath, 'utf8');

        console.log('Read SQL script, executing queries...');

        // Execute the script
        await connection.query(sqlScript);

        console.log('✅ Database imported successfully!');
        
        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error importing database:', error.message);
        process.exit(1);
    }
}

importDatabase();
