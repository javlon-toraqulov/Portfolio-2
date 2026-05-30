'use strict';

const path = require('path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(__dirname));

app.get('/health', (_req, res) => {
    res.json({ ok: true });
});

app.post('/api/contact', async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const contact = typeof req.body?.contact === 'string' ? req.body.contact.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!name || !contact || !message) {
        return res.status(400).json({
            ok: false,
            message: "Barcha maydonlarni to'ldiring."
        });
    }

    const token = process.env.TG_BOT_TOKEN;
    const chatId = process.env.TG_CHAT_ID;

    if (!token || !chatId) {
        return res.status(500).json({
            ok: false,
            message: "Server sozlamalari to'liq emas. TG_BOT_TOKEN va TG_CHAT_ID ni kiriting."
        });
    }

    const text = [
        'Yangi portfolio xabari',
        '',
        'Ism: ' + name,
        'Aloqa: ' + contact,
        '',
        'Xabar:',
        message
    ].join('\n');

    try {
        const tgResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text
            })
        });

        const tgData = await tgResponse.json();

        if (!tgResponse.ok || !tgData.ok) {
            throw new Error(tgData?.description || 'Telegram API xatoligi');
        }

        return res.json({ ok: true });
    } catch (error) {
        console.error('Telegram send error:', error);
        return res.status(502).json({
            ok: false,
            message: "Xabar yuborishda xatolik bo'ldi. Keyinroq qayta urinib ko'ring."
        });
    }
});

app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started on port ${PORT}`);
});
