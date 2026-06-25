const { pool } = require('./config/db');

async function setupSettings() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS store_settings (
                setting_key VARCHAR(100) PRIMARY KEY,
                setting_value TEXT NOT NULL
            )
        `);

        const defaultSettings = [
            ['storeName', 'Sri Venkateshwara Sarees'],
            ['supportEmail', 'support@srisarees.com'],
            ['supportPhone', '+91 98765 43210'],
            ['storeAddress', '123, Silk Street, Kanchipuram, Tamil Nadu - 631502'],
            ['currency', 'INR (₹)'],
            ['enableCOD', 'true'],
            ['enableUPI', 'true'],
            ['razorpayKey', 'rzp_live_xxxxxxxxxxxxxx'],
            ['flatRate', '150'],
            ['freeShippingThreshold', '2000'],
            ['deliveryDaysMin', '3'],
            ['deliveryDaysMax', '7'],
            ['aboutUsContent', '<div style="max-width: 800px; margin: 0 auto;"><h2>Welcome to Sri Venkateshwara Sarees</h2><p>Established in the heart of Kanchipuram, we have been preserving the rich heritage of handwoven silk sarees for over 3 generations. Our master weavers pour their heart and soul into every warp and weft, creating masterpieces that transcend time.</p><p>Every saree tells a story of tradition, culture, and unparalleled craftsmanship. Whether you are looking for a bridal Kanjivaram, a lightweight daily wear cotton, or a vibrant party wear saree, we have something to make your special moments even more memorable.</p></div>'],
            ['contactUsContent', '<div style="max-width: 800px; margin: 0 auto;"><h2>Contact Information</h2><p>We would love to hear from you! Please reach out to us using the details below:</p><ul><li><strong>Address:</strong> 123, Silk Street, Kanchipuram, Tamil Nadu - 631502</li><li><strong>Email:</strong> support@srisarees.com</li><li><strong>Phone:</strong> +91 98765 43210</li></ul><p>Our store is open Monday to Saturday, 9:00 AM to 8:00 PM.</p></div>']
        ];

        for (const [key, value] of defaultSettings) {
            await pool.query(
                'INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES (?, ?)',
                [key, value]
            );
        }

        console.log('Settings table created and seeded successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Error setting up settings:', err);
        process.exit(1);
    }
}

setupSettings();
