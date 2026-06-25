const mysql = require('mysql2/promise');
require('dotenv').config();

async function check() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sri_sarees_db'
  });
  const [rows] = await pool.query("DESCRIBE coupons");
  console.log(rows);
  process.exit(0);
}
check();
