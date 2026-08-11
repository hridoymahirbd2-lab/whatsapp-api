const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');
const TelegramBot = require('node-telegram-bot-api');

const app = express();
const PORT = process.env.PORT || 10000;

// Render-এর জন্য এক্সপ্রেশন সার্ভার চালু রাখা জরুরি
app.get('/', (req, res) => {
    res.send('WhatsApp Bot is Running Successfully!');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});

const client = new Client({ authStrategy: new LocalAuth(), puppeteer: { args: ['--no-sandbox'] } });
const bot = new TelegramBot('8826204673:AAGZ1o9Yw4gJp3-fqDaaqnGlQOId4W9GbG0', { polling: true });

let stats = {
    totalSent: 0,
    balance: 0.00
};

let userState = {};
const customMessage = "If you want earn free money join telegram https://t.me/hridoyrojikop";

function generateRandomBDNumber() {
    const prefixes = ['017', '018', '019', '016', '013', '014', '015'];
    return '88' + prefixes[Math.floor(Math.random() * prefixes.length)] + Math.floor(10000000 + Math.random() * 90000000).toString().substring(0, 8);
}

client.initialize();

bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, "স্বাগতম! নিচে থেকে আপনার প্রয়োজনীয় অপশন সিলেক্ট করুন:", {
        reply_markup: {
            keyboard: [
                [{ text: "Send Message" }, { text: "My Account" }],
                [{ text: "Withdraw" }, { text: "Support" }]
            ],
            resize_keyboard: true
        }
    });
});

bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text ? msg.text.trim() : '';

    if (!text) return;

    if (userState[chatId] === 'waiting_for_bkash') {
        const bkashNum = text;
        userState[chatId] = null;
        stats.balance = 0;
        bot.sendMessage(chatId, `✅ আপনার উইথড্র রিকোয়েস্ট সফলভাবে গ্রহণ করা হয়েছে!\nবিকাশ নাম্বার: ${bkashNum}\nখুব শীঘ্রই পেমেন্ট কমপ্লিট করে দেওয়া হবে।`);
        return;
    }

    if (/^\d{10,15}$/.test(text.replace(/\D/g, ''))) {
        const code = await client.requestPairingCode(text.replace(/\D/g, ''));
        bot.sendMessage(chatId, `🔗 লিংক কোড: ${code}\nকোডটি আপনার হোয়াটসঅ্যাপে বসিয়ে ডিভাইস লিংক করে নিন।`);
    } 
    else if (text === "Send Message") {
        const randomNum = generateRandomBDNumber();
        try {
            await client.sendMessage(randomNum + '@c.us', customMessage);
            stats.totalSent += 1;
            stats.balance += 0.03;
            bot.sendMessage(msg.chat.id, `✅ মেসেজ সফল! ${randomNum} নাম্বারে পাঠানো হয়েছে।`);
        } catch (e) {
            bot.sendMessage(msg.chat.id, "❌ মেসেজ যায়নি, অন্য নাম্বারে ট্রাই করুন!");
        }
    } 
    else if (text === "My Account") {
        bot.sendMessage(msg.chat.id, 
            "📊 **আপনার একাউন্ট স্ট্যাটাস:**\n\n" +
            "📩 মোট পাঠানো মেসেজ: " + stats.totalSent + "\n" +
            "💰 বর্তমান ব্যালেন্স: $" + stats.balance.toFixed(2)
        );
    } 
    else if (text === "Withdraw") {
        if (stats.balance < 1.00) {
            bot.sendMessage(msg.chat.id, `❌ দুঃখিত! উইথড্র করতে হলে আপনার অ্যাকাউন্টে মিনিমাম ১ ডলার ($1.00) থাকতে হবে।\nআপনার বর্তমান ব্যালেন্স: $${stats.balance.toFixed(2)}`);
        } else {
            userState[chatId] = 'waiting_for_bkash';
            bot.sendMessage(msg.chat.id, `💰 আপনার বর্তমান ব্যালেন্স: $${stats.balance.toFixed(2)}\n\nউইথড্র করার জন্য আপনার **বিকাশ নাম্বারটি** লিখে পাঠান:`);
        }
    } 
    else if (text === "Support") {
        bot.sendMessage(msg.chat.id, "📞 যেকোনো প্রয়োজনে যোগাযোগ করুন: @hyarohi1");
    }
});
