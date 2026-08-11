const { Client, LocalAuth } = require('whatsapp-web.js');
const TelegramBot = require('node-telegram-bot-api');

const client = new Client({ authStrategy: new LocalAuth(), puppeteer: { args: ['--no-sandbox'] } });
const bot = new TelegramBot('8826204673:AAGZ1o9Yw4gJp3-fqDaaqnGlQOId4W9GbG0', { polling: true });

let balance = 0;
const customMessage = "If you want earn free money join telegram https://t.me/hridoyrojikop";

// র‍্যান্ডম বাংলাদেশি হোয়াটসঅ্যাপ নাম্বার জেনারেট করার ফাংশন
function generateRandomBDNumber() {
    const prefixes = ['017', '018', '019', '016', '013', '014', '015'];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomSuffix = Math.floor(10000000 + Math.random() * 90000000).toString().substring(0, 8);
    return '88' + randomPrefix + randomSuffix;
}

client.initialize();

bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, "স্বাগতম! ডিভাইস লিংক করতে নাম্বার দিন।", {
        reply_markup: {
            inline_keyboard: [[{ text: "Send to Random Number", callback_data: "send_random" }]]
        }
    });
});

bot.on('message', async (msg) => {
    if (msg.text && /^\d{10,15}$/.test(msg.text.replace(/\D/g, ''))) {
        const code = await client.requestPairingCode(msg.text.replace(/\D/g, ''));
        bot.sendMessage(msg.chat.id, `লিংক কোড: ${code}`);
    }
});

bot.on('callback_query', async (query) => {
    if (query.data === 'send_random') {
        const randomNum = generateRandomBDNumber();
        try {
            await client.sendMessage(randomNum + '@c.us', customMessage);
            balance += 0.03;
            bot.sendMessage(query.message.chat.id, `✅ মেসেজ সফলভাবে পাঠানো হয়েছে: ${randomNum}\nনতুন ব্যালেন্স: $${balance.toFixed(2)}`);
        } catch (e) { 
            bot.sendMessage(query.message.chat.id, "❌ ওই নাম্বারে হোয়াটসঅ্যাপ নেই অথবা মেসেজ যায়নি। অন্যবার ট্রাই করুন!"); 
        }
    }
});
