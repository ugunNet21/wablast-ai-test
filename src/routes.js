// src/routes.js
const { generateMessage } = require('./ai');
const { sendTextMessage } = require('./whatsapp');
const { pool } = require('./database');
const config = require('./config');

async function routes(fastify, options) {
    
    fastify.post('/blast', async (request, reply) => {
        // TERIMA FORMAT BARU: targets = [{ phone: '628x', name: 'Budi' }]
        const { targets, topic } = request.body;

        if (!targets || !Array.isArray(targets) || !topic) {
            return reply.code(400).send({ error: 'Format JSON salah. Gunakan "targets": [{ "phone": "...", "name": "..." }]' });
        }

        // 1. Simpan Campaign
        let campaignId = null;
        try {
            const [result] = await pool.query(
                'INSERT INTO campaigns (name, message_template, status) VALUES (?, ?, ?)',
                [`Blast: ${topic}`, `AI Generated (${config.AI_MODEL})`, 'processing']
            );
            campaignId = result.insertId;
        } catch (err) { console.error('DB Error:', err); }

        reply.send({ 
            status: 'success', 
            campaign_id: campaignId,
            message: `Memproses ${targets.length} kontak di background.` 
        });

        processBlast(targets, topic, campaignId);
    });
}

async function processBlast(targets, topic, campaignId) {
    console.log(`🚀 Campaign #${campaignId} Dimulai: "${topic}"`);

    // Generate 1 Template Pesan Utama (supaya konsisten)
    // Atau pindahkan ke dalam loop jika ingin setiap orang dapat teks beda-beda (unik)
    // Di sini kita taruh di dalam loop agar pesannya "Unik" tiap orang (mengurangi risiko spam)
    
    for (const [index, target] of targets.entries()) {
        const phone = target.phone;
        const name = target.name || 'Kak'; // Fallback jika nama kosong
        
        let status = 'failed';
        let errorMessage = null;
        let finalMessage = '';

        try {
            // A. Simpan/Update Kontak ke DB (Upsert)
            await pool.query(
                `INSERT INTO contacts (phone_number, name) VALUES (?, ?) 
                 ON DUPLICATE KEY UPDATE name = VALUES(name)`,
                [phone, name]
            );

            // B. Generate Pesan & Replace Variable
            let rawMessage = await generateMessage(topic);
            
            // 🔥 DINAMIS: Ganti {{name}} dengan nama asli
            finalMessage = rawMessage.replace(/{{name}}/g, name).replace(/\[Nama\]/g, name);

            // C. Kirim WA
            await sendTextMessage(phone, finalMessage);
            status = 'sent';
            console.log(`[${index + 1}/${targets.length}] ✅ Terkirim ke ${name} (${phone})`);

            // Delay Acak
            const delay = Math.floor(Math.random() * (config.MAX_DELAY_MS - config.MIN_DELAY_MS + 1)) + config.MIN_DELAY_MS;
            await new Promise(r => setTimeout(r, delay));

        } catch (err) {
            errorMessage = err.message;
            console.error(`[${index + 1}/${targets.length}] ❌ Gagal ke ${phone}:`, err.message);
        }

        // D. Log DB
        if (campaignId) {
            try {
                await pool.query(
                    'INSERT INTO message_logs (campaign_id, phone_number, message, status, error_message, sent_at) VALUES (?, ?, ?, ?, ?, NOW())',
                    [campaignId, phone, finalMessage, status, errorMessage]
                );
            } catch (e) {}
        }
    }
    
    if (campaignId) {
        await pool.query('UPDATE campaigns SET status = ? WHERE id = ?', ['completed', campaignId]);
    }
    console.log('🏁 Blast Selesai.');
}

module.exports = routes;