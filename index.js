const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');

const app = express();
app.use(express.json());

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.initialize();

app.post('/get-code', async (req, res) => {
    try {
        const code = await client.requestPairingCode(req.body.phone);
        res.json({ success: true, pairingCode: code });
    } catch (error) {
        res.json({ success: false, error: error.message });
    }
});

app.post('/send-sms', async (req, res) => {
    try {
        await client.sendMessage(req.body.number + '@c.us', req.body.message);
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
