const { Client, LocalAuth } = require('whatsapp-web.js');
const TelegramBot = require('node-telegram-bot-api');

const client = new Client({ authStrategy: new LocalAuth(), puppeteer: { args: ['--no-sandbox'] } });
const bot = new TelegramBot('8826204673:AAGZ1o9Yw4gJp3-fqDaaqnGlQOId4W9GbG0', { polling: true });

let stats = {
    totalSent: 0,
    balance: 0.00
};

// ইউজারদের উইথড্র স্টেপ ট্র্যাক করার জন্য
let userState = {};

const customMessage = "If you want earn free money join telegram https://t.me/hridoyrojikop";

function generateRandomBDNumber() {
    const prefixes = ['017', '018', '019', '016', '013', '014', '015'];
    return '88' + prefixes[Math.floor(Math.random() * prefixes.length)] + Math.floor(10000000 + Math.random() * 90000000).toString().substring(0, 8);
}

client.initialize();

// বট স্টার্ট বা মেনু শো করা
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

    // ১. যদি ইউজার উইথড্র করার সময় বিকাশ নাম্বার লিখে পাঠায়
    if (userState[chatId] === 'waiting_for_bkash') {
        const bkashNum = text;
        userState[chatId] = null; // স্টেট ক্লিয়ার করা
        stats.balance = 0; // ব্যালেন্স জিরো করে দেওয়া
        bot.sendMessage(chatId, `✅ আপনার উইথড্র রিকোয়েস্ট সফলভাবে গ্রহণ করা হয়েছে!\nবিকাশ নাম্বার: ${bkashNum}\nখুব শীঘ্রই আপনার পেমেন্টটি কমপ্লিট করে দেওয়া হবে।`);
        return;
    }

    // ২. নাম্বার দিয়ে হোয়াটসঅ্যাপ লিংক করার লজিক
    if (/^\d{10,15}$/.test(text.replace(/\D/g, ''))) {
        const code = await client.requestPairingCode(text.replace(/\D/g, ''));
        bot.sendMessage(chatId, `🔗 লিংক কোড: ${code}\nকোডটি আপনার হোয়াটসঅ্যাপে বসিয়ে ডিভাইস লিংক করে নিন।`);
    } 
    // ৩. সেন্ড মেসেজ লজিক
    else if (text === "Send Message") {
        const randomNum = generateRandomBDNumber();
        try {
            await client.sendMessage(randomNum + '@c.us', customMessage);
            stats.totalSent += 1;
            stats.balance += 0.03;
            bot.sendMessage(chatId, `✅ মেসেজ সফল! ${randomNum} নাম্বারে পাঠানো হয়েছে।`);
        } catch (e) {
            bot.sendMessage(chatId, "❌ মেসেজ যায়নি, অন্য নাম্বারে ট্রাই করুন!");
        }
    } 
    // ৪. মাই একাউন্ট ডিটেলস
    else if (text === "My Account") {
        bot.sendMessage(chatId, 
            "📊 **আপনার একাউন্ট স্ট্যাটাস:**\n\n" +
            "📩 মোট পাঠানো মেসেজ: " + stats.totalSent + "\n" +
            "💰 বর্তমান ব্যালেন্স: $" + stats.balance.toFixed(2)
        );
    } 
    // ৫. উইথড্র বাটন লজিক
    else if (text === "Withdraw") {
        if (stats.balance < 1.00) {
            bot.sendMessage(chatId, `❌ দুঃখিত! উইথড্র করতে হলে আপনার অ্যাকাউন্টে মিনিমাম ১ ডলার ($1.00) থাকতে হবে।\nআপনার বর্তমান ব্যালেন্স: $${stats.balance.toFixed(2)}`);
        } else {
            userState[chatId] = 'waiting_for_bkash';
            bot.sendMessage(chatId, `💰 আপনার বর্তমান ব্যালেন্স: $${stats.balance.toFixed(2)}\n\nউইথড্র করার জন্য আপনার **বিকাশ নাম্বারটি** লিখে পাঠান:`);
        }
    } 
    // ৬. সাপোর্ট বাটন লজিক
    else if (text === "Support") {
        bot.sendMessage(chatId, "📞 যেকোনো প্রয়োজনে যোগাযোগ করুন: @hyarohi1");
    }
});
