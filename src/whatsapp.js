// src/whatsapp.js
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');

let sock;
let isConnected = false;

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        browser: ["Wabot", "Chrome", "1.0.0"], // Ganti browser name biar unik
        connectTimeoutMs: 60000,
        syncFullHistory: false // Biar cepat, jangan sync chat history lama
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log('\nScan QR Code Baru:');
            qrcode.generate(qr, { small: true });
        }

        if (connection === 'close') {
            isConnected = false;
            // Hapus sock agar tidak dipanggil saat mati
            const shouldReconnect = (lastDisconnect.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log(`⚠️ Koneksi Putus (Reason: ${lastDisconnect?.error}). Reconnect: ${shouldReconnect}`);
            
            if (shouldReconnect) {
                // Beri jeda sedikit sebelum reconnect
                setTimeout(connectToWhatsApp, 3000);
            }
        } else if (connection === 'open') {
            isConnected = true;
            console.log('✅ WhatsApp Terhubung Siap Kirim!');
        }
    });
}

async function sendTextMessage(number, text) {
    if (!isConnected || !sock) {
        throw new Error('WA Belum Terkoneksi (Waiting for Connection...)');
    }

    const jid = number.replace(/\D/g, '') + '@s.whatsapp.net';
    
    // Cek keberadaan nomor di WA (Optional: matikan jika bikin lambat)
    const [onwa] = await sock.onWhatsApp(jid);
    if (!onwa?.exists) {
        throw new Error('Nomor tidak terdaftar di WhatsApp');
    }

    await sock.sendMessage(jid, { text: text });
    return true;
}

module.exports = { connectToWhatsApp, sendTextMessage };