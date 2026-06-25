const { pool } = require('./config/db');

async function setupNotifications() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS admin_notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                type VARCHAR(50) NOT NULL,
                title VARCHAR(200) NOT NULL,
                message TEXT NOT NULL,
                is_read BOOLEAN DEFAULT FALSE,
                link VARCHAR(200) DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('admin_notifications table created successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Error setting up notifications table:', err);
        process.exit(1);
    }
}

setupNotifications();
