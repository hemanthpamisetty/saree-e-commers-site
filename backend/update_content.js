const { pool } = require('./config/db');

async function run() {
    try {
        const aboutUsHtml = `<div style="max-width: 800px; margin: 0 auto;"><h2>Welcome to Sri Venkateshwara Sarees</h2><p>Established in the heart of Dharmavaram, we have been preserving the rich heritage of handwoven silk sarees for over 3 generations. Our master weavers pour their heart and soul into every warp and weft, creating masterpieces that transcend time.</p><p>Every saree tells a story of tradition, culture, and unparalleled craftsmanship. Whether you are looking for a bridal Kanjivaram, a lightweight daily wear cotton, or a vibrant party wear saree, we have something to make your special moments even more memorable.</p></div>`;

        const contactUsHtml = `<div style="max-width: 800px; margin: 0 auto;"><h2>Contact Information</h2><p>We would love to hear from you! Please reach out to us using the details below:</p><ul><li><strong>Address:</strong> 30-321, Balaji Nagar, Dharmavaram, Andhera Pradesh - 515671</li><li><strong>Email:</strong> srivenkateshwarasarees11@gmail.com</li><li><strong>Phone:</strong> +91 9885501429</li></ul><p>Our store is open Monday to Saturday, 9:00 AM to 8:00 PM.</p></div>`;

        await pool.query('UPDATE store_settings SET setting_value = ? WHERE setting_key = ?', [aboutUsHtml, 'aboutUsContent']);
        await pool.query('UPDATE store_settings SET setting_value = ? WHERE setting_key = ?', [contactUsHtml, 'contactUsContent']);
        console.log('Updated db successfully');
    } catch(e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
run();
