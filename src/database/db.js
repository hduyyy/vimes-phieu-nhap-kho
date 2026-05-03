require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Pool ket noi den database chinh
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

pool.on('error', (err) => {
    console.error('Lỗi kết nối database:', err);
});

// Ham khoi tao database
async function initDatabase() {
    // Pool ket noi den database 'postgres' de tao database moi
    const adminPool = new Pool({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: 'postgres',
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    });

    try {
        console.log('Đang khởi tạo database...');
        
        // Tao database neu chua ton tai
        console.log(`Kiểm tra database "${process.env.DB_NAME}"...`);
        const checkDb = await adminPool.query(
            `SELECT 1 FROM pg_database WHERE datname = $1`,
            [process.env.DB_NAME]
        );
        
        if (checkDb.rows.length === 0) {
            console.log(`Database "${process.env.DB_NAME}" chưa tồn tại, đang tạo...`);
            await adminPool.query(`CREATE DATABASE "${process.env.DB_NAME}"`);
            console.log(`✓ Database "${process.env.DB_NAME}" đã được tạo`);
        } else {
            console.log(`✓ Database "${process.env.DB_NAME}" đã tồn tại`);
        }
        
        // Tao cac bang
        console.log('Đang tạo các bảng...');
        const schemaSQL = fs.readFileSync(
            path.join(__dirname, 'schema.sql'),
            'utf8'
        );
        
        await pool.query(schemaSQL);
        console.log('✓ Các bảng đã được tạo thành công');
        
        console.log('\n✓ Khởi tạo database thành công!');
        process.exit(0);
    } catch (error) {
        console.error('✗ Lỗi khởi tạo database:', error.message);
        process.exit(1);
    } finally {
        await adminPool.end();
        await pool.end();
    }
}

// Chay init neu file duoc goi truc tiep
if (require.main === module) {
    initDatabase();
}

module.exports = pool;
