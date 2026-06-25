const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sri_sarees_db'
  });

  try {
    await pool.query(`ALTER TABLE orders MODIFY COLUMN status ENUM('pending','confirmed','packed','shipped','out_for_delivery','delivered','cancelled','return_requested','returned','exchange_requested','exchanged') DEFAULT 'pending'`);
    console.log('Schema updated successfully');
  } catch(e) {
    console.error(e);
  }
  process.exit(0);
}

run();
