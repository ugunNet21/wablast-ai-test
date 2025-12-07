// src/ai.js
const { Ollama } = require('ollama');
const config = require('./config');

const ollama = new Ollama({ host: config.OLLAMA_HOST });

async function generateMessage(topic) {
    try {
        const companyName = process.env.COMPANY_NAME || 'Kami';
        
        // Prompt yang lebih ketat (Strict)
        const prompt = `
        Bertindaklah sebagai copywriter profesional.
        Tugas: Buat 1 variasi pesan WhatsApp promosi singkat tentang "${topic}".
        
        Aturan Wajib:
        1. Jangan gunakan subject line.
        2. Jangan ada kata pengantar seperti "Tentu", "Ini contoh", dll. Langsung isi pesan.
        3. Gunakan "{{name}}" sebagai placeholder nama penerima.
        4. Gunakan nama perusahaan "${companyName}" di penutup.
        5. Bahasa Indonesia yang santai, persuasif, dan menggunakan sedikit emoji.
        6. Pesan harus siap kirim.
        `;
        
        const response = await ollama.chat({
            model: config.AI_MODEL,
            messages: [{ role: 'user', content: prompt }],
            options: { temperature: 0.7 } // Kreatif tapi terarah
        });

        // Bersihkan output jaga-jaga AI masih bandel (menghapus tanda kutip luar jika ada)
        let cleanText = response.message.content.trim();
        cleanText = cleanText.replace(/^"|"$/g, ''); 
        
        return cleanText;
    } catch (error) {
        console.error('❌ Error AI:', error.message);
        return `Halo {{name}}, kami ada info menarik tentang ${topic}. Salam, ${process.env.COMPANY_NAME}`;
    }
}

module.exports = { generateMessage };