const { pool } = require('./config/db');

async function test() {
    try {
        const [rows] = await pool.query('DESCRIBE products;');
        console.log("COLUMNS:", rows.map(r => r.Field));
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
test();
