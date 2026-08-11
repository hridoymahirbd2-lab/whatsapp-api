const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');
const TelegramBot = require('node-telegram-bot-api');

const app = express();

const token = '8826204673:AAGZ1o9Yw4gJp3-fqDaaqnGlQOId4W9GbG0';
const bot = new TelegramBot(token, {polling: true});

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

let isClientReady = false;

client.initialize();

client.on('ready', () => {
    isClientReady = true;
    console.log('WhatsApp Client is ready!');
});

bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    let text = msg.text ? msg.text.trim() : '';

    if (!text) return;

    if (text.startsWith('/start')) {
        bot.sendMessage(chatId, 
            "🤖 **WhatsApp Link Bot-এ স্বাগতম!**\n\n" +
            "হোয়াটসঅ্যাপ লিংক করতে শুধু আপনার নাম্বারটি পাঠিয়ে দিন (যেমন: `01712345678`, `+88017...` বা যেকোনো ফরম্যাটে)। বট নিজে থেকেই সেটি ঠিক করে কোড পাঠিয়ে দেবে!\n\n" +
            "📤 **মেসেজ পাঠাতে ব্যবহার করুন:**\n" +
            "`/sms নাম্বার মেসেজ`"
        );
        return;
    }

    if (text.startsWith('/sms')) {
        const parts = text.split(" ", 3);
        if (parts[1] && parts[2]) {
            if (!isClientReady) {
                bot.sendMessage(chatId, '⚠️ হোয়াটসঅ্যাপ সার্ভার এখনো প্রস্তুত নয়!');
                return;
            }
            try {
                let cleanNum = parts[1].replace(/[\+\s\-\(\)]/g, '');
                if (cleanNum.startsWith('0')) {
                    cleanNum = '88' + cleanNum; // বাংলাদেশের নাম্বারের জন্য অটো কান্ট্রি কোড যুক্ত করা
                }
                await client.sendMessage(cleanNum + '@c.us', parts[2]);
                bot.sendMessage(chatId, '✅ মেসেজ সফলভাবে পাঠানো হয়েছে!');
            } catch (error) {
                bot.sendMessage(chatId, `❌ মেসেজ পাঠাতে সমস্যা! এরর: ${error.message}`);
            }
        } else {
            bot.sendMessage(chatId, "সঠিক নিয়ম: /sms নাম্বার মেসেজ");
        }
        return;
    }

    // ১. নাম্বারের ভেতর থেকে সমস্ত স্পেস, প্লাস, ড্যাশ বা ব্র্যাকেট সরিয়ে ফেলা
    let cleanedText = text.replace(/[\+\s\-\(\)]/g, '');

    // ২. নাম্বারটি যদি শূন্য দিয়ে শুরু হয় (যেমন: 017...), তবে তার সামনে স্বয়ংক্রিয়ভাবে 88 যুক্ত করে নেওয়া (বাংলাদেশের জন্য)
    if (cleanedText.startsWith('0') && cleanedText.length === 11) {
        cleanedText = '88' + cleanedText;
    }
    
    // যদি লেখাটি ১০ থেকে ১৫ ডিজিটের বৈধ নাম্বার হয়
    if (/^\d{10,15}$/.test(cleanedText)) {
        if (!isClientReady) {
            bot.sendMessage(chatId, '⚠️ হোয়াটসঅ্যাপ এখনো পুরোপুরি প্রস্তুত হয়নি। ৩০ সেকেন্ড অপেক্ষা করে আবার নাম্বারটি দিন।');
            return;
        }

        bot.sendMessage(chatId, '⏳ কোড তৈরি হচ্ছে, দয়া করে ১০-১৫ সেকেন্ড অপেক্ষা করুন...');
        try {
            const code = await client.requestPairingCode(cleanedText);
            bot.sendMessage(chatId, `✅ আপনার Pairing Code: \`${code}\`\n\nএই কোডটি আপনার WhatsApp-এ বসিয়ে ডিভাইস লিংক করে নিন।`, { parse_mode: 'Markdown' });
        } catch (error) {
            bot.sendMessage(chatId, `❌ কোড জেনারেট করতে সমস্যা হয়েছে! এরর: ${error.message}`);
        }
    } else {
        bot.sendMessage(chatId, "⚠️ এটি সঠিক নাম্বার হিসেবে চেনা যায়নি। দয়া করে আপনার সঠিক হোয়াটসঅ্যাপ নাম্বারটি দিন।");
    }
});

app.get('/', (req, res) => res.send('WhatsApp Bot is Running!'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
