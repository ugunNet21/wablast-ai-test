// server.js
const fastify = require('fastify')({ logger: true });
const { connectToWhatsApp } = require('./src/whatsapp');
const { checkConnection } = require('./src/database'); // Import DB
const appRoutes = require('./src/routes');
const config = require('./src/config');

// Registrasi Routes
fastify.register(appRoutes);

const start = async () => {
    try {
        console.log('--- SYSTEM STARTUP ---');
        
        // 1. Cek Koneksi Database
        await checkConnection();

        // 2. Koneksikan WA
        connectToWhatsApp(); 
        // Note: connectToWhatsApp bersifat async event-based, tidak perlu 'await' blocking 
        // kecuali kita mau menahan server start sampai login (biasanya tidak perlu).

        // 3. Start Server
        await fastify.listen({ port: config.PORT, host: '0.0.0.0' });
        console.log(`Server API berjalan di http://localhost:${config.PORT}`);
        
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();