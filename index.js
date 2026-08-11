const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');
const TelegramBot = require('node-telegram-bot-api');

const app = express();

// আপনার টেলিগ্রাম বটের টোকেন
const token = '8826204673:AAGZ1o9Yw4gJp3-fqDaaqnGlQOId4W9GbG0';
const bot = new TelegramBot(token, {polling: true});

// হোয়াটসঅ্যাপ ক্লায়েন্ট
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.initialize();

client.on('ready', () => {
    console.log('WhatsApp Client is ready!');
});

// ১. কোড নেওয়ার কমান্ড
bot.onText(/\/link (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const phone = match[1];
    bot.sendMessage(chatId, 'কোড তৈরি হচ্ছে, দয়া করে ১০-১৫ সেকেন্ড অপেক্ষা করুন...');
    try {
        const code = await client.requestPairingCode(phone);
        bot.sendMessage(chatId, `আপনার Pairing Code: ${code}\n\nএই কোডটি আপনার WhatsApp-এ বসিয়ে ডিভাইস লিংক করুন।`);
    } catch (error) {
        bot.sendMessage(chatId, `কোড জেনারেট করতে সমস্যা হয়েছে! এরর: ${error.message}`);
    }
});

// ২. মেসেজ পাঠানোর কমান্ড
bot.onText(/\/sms (.+?) (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const number = match[1];
    const textMsg = match[2];
    try {
        await client.sendMessage(number + '@c.us', textMsg);
        bot.sendMessage(chatId, '✅ মেসেজ সফলভাবে পাঠানো হয়েছে!');
    } catch (error) {
        bot.sendMessage(chatId, `❌ মেসেজ পাঠাতে সমস্যা! এরর: ${error.message}`);
    }
});

bot.on('message', (msg) => {
    if (msg.text && !msg.text.startsWith('/')) {
        bot.sendMessage(msg.chat.id, "স্বাগতম! কমান্ডগুলো ব্যবহার করুন:\n১. /link আপনার_নাম্বার\n২. /sms নাম্বার মেসেজ");
    }
});

app.get('/', (req, res) => res.send('WhatsApp Bot is Running!'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
