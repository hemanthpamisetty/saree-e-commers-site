const mysql = require('mysql2/promise');
require('dotenv').config();

async function cleanDuplicates() {
    console.log('Cleaning duplicate data...');
    
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'Hemu@123',
            database: process.env.DB_NAME || 'saree_store',
            multipleStatements: true
        });

        // Remove duplicate users (keep the first one)
        const [dupUsers] = await connection.query(`
            SELECT email, COUNT(*) as cnt FROM users GROUP BY email HAVING cnt > 1
        `);
        for (const row of dupUsers) {
            const [ids] = await connection.query(`SELECT id FROM users WHERE email = ? ORDER BY id ASC`, [row.email]);
            if (ids.length > 1) {
                const keepId = ids[0].id;
                const deleteIds = ids.slice(1).map(r => r.id);
                await connection.query(`DELETE FROM users WHERE id IN (?)`, [deleteIds]);
                console.log(`  Removed ${deleteIds.length} duplicate user(s) for email: ${row.email}`);
            }
        }

        // Remove duplicate products (keep the first one by name)
        const [dupProducts] = await connection.query(`
            SELECT name, COUNT(*) as cnt FROM products GROUP BY name HAVING cnt > 1
        `);
        for (const row of dupProducts) {
            const [ids] = await connection.query(`SELECT id FROM products WHERE name = ? ORDER BY id ASC`, [row.name]);
            if (ids.length > 1) {
                const keepId = ids[0].id;
                const deleteIds = ids.slice(1).map(r => r.id);
                await connection.query(`DELETE FROM products WHERE id IN (?)`, [deleteIds]);
                console.log(`  Removed ${deleteIds.length} duplicate product(s): ${row.name}`);
            }
        }

        // Remove duplicate categories
        const [dupCats] = await connection.query(`
            SELECT name, COUNT(*) as cnt FROM categories GROUP BY name HAVING cnt > 1
        `);
        for (const row of dupCats) {
            const [ids] = await connection.query(`SELECT id FROM categories WHERE name = ? ORDER BY id ASC`, [row.name]);
            if (ids.length > 1) {
                const deleteIds = ids.slice(1).map(r => r.id);
                await connection.query(`DELETE FROM categories WHERE id IN (?)`, [deleteIds]);
                console.log(`  Removed ${deleteIds.length} duplicate category(s): ${row.name}`);
            }
        }

        // Remove duplicate coupons
        const [dupCoupons] = await connection.query(`
            SELECT coupon_code, COUNT(*) as cnt FROM coupons GROUP BY coupon_code HAVING cnt > 1
        `);
        for (const row of dupCoupons) {
            const [ids] = await connection.query(`SELECT id FROM coupons WHERE coupon_code = ? ORDER BY id ASC`, [row.coupon_code]);
            if (ids.length > 1) {
                const deleteIds = ids.slice(1).map(r => r.id);
                await connection.query(`DELETE FROM coupons WHERE id IN (?)`, [deleteIds]);
                console.log(`  Removed ${deleteIds.length} duplicate coupon(s): ${row.coupon_code}`);
            }
        }

        // Remove duplicate banners
        const [dupBanners] = await connection.query(`
            SELECT title, COUNT(*) as cnt FROM banners GROUP BY title HAVING cnt > 1
        `);
        for (const row of dupBanners) {
            const [ids] = await connection.query(`SELECT id FROM banners WHERE title = ? ORDER BY id ASC`, [row.title]);
            if (ids.length > 1) {
                const deleteIds = ids.slice(1).map(r => r.id);
                await connection.query(`DELETE FROM banners WHERE id IN (?)`, [deleteIds]);
                console.log(`  Removed ${deleteIds.length} duplicate banner(s): ${row.title}`);
            }
        }

        // Summary
        const [userCount] = await connection.query('SELECT COUNT(*) as c FROM users');
        const [productCount] = await connection.query('SELECT COUNT(*) as c FROM products');
        const [catCount] = await connection.query('SELECT COUNT(*) as c FROM categories');
        
        console.log('\n✅ Cleanup complete!');
        console.log(`   Users: ${userCount[0].c}`);
        console.log(`   Products: ${productCount[0].c}`);
        console.log(`   Categories: ${catCount[0].c}`);

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

cleanDuplicates();
