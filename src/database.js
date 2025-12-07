// src/database.js
const mysql = require('mysql2/promise');
const config = require('./config');

const pool = mysql.createPool({
    host: config.DB.host,
    user: config.DB.user,
    password: config.DB.password,
    database: config.DB.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function checkConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database MySQL Terhubung!');
        connection.release();
    } catch (error) {
        console.error('❌ Gagal koneksi Database:', error.message);
    }
}

module.exports = { pool, checkConnection };