// src/config.js
require('dotenv').config();

module.exports = {
    PORT: process.env.PORT || 3000,
    
    // Database
    DB: {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME
    },

    // AI
    OLLAMA_HOST: process.env.OLLAMA_HOST,
    AI_MODEL: process.env.AI_MODEL || 'gemma3:1b',
    
    // Delay
    MIN_DELAY_MS: parseInt(process.env.MIN_DELAY_MS) || 5000,
    MAX_DELAY_MS: parseInt(process.env.MAX_DELAY_MS) || 15000
};