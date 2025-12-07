// setup-db.js
require('dotenv').config();
const mysql = require('mysql2/promise');

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    multipleStatements: true // Penting agar bisa eksekusi banyak query sekaligus
};

const schemaSql = `
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100),
    email VARCHAR(150) UNIQUE,
    wa_number VARCHAR(20),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contacts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    phone_number VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100),
    tags JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS campaigns (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200),
    message_template TEXT,
    status ENUM('processing', 'completed', 'failed') DEFAULT 'processing',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS message_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    campaign_id INT,
    phone_number VARCHAR(20),
    message TEXT,
    status ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
    error_message TEXT,
    sent_at DATETIME,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
);
`;

async function createTables() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('🔌 Terhubung ke Database...');
        
        await connection.query(schemaSql);
        console.log('✅ Tabel berhasil dibuat (users, contacts, campaigns, message_logs)');
        
        await connection.end();
    } catch (err) {
        console.error('❌ Gagal membuat tabel:', err.message);
    }
}

createTables();