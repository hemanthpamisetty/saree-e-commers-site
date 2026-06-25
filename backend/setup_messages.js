const { pool } = require('./config/db');

async function setupMessages() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS contact_messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                subject VARCHAR(200) NOT NULL,
                message TEXT NOT NULL,
                is_read BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('contact_messages table created successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Error setting up messages table:', err);
        process.exit(1);
    }
}

setupMessages();
