const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

if (!token || !chatId) {
  throw new Error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID");
}

const text = "Upcoming Games Daily Check - edit notify-games.mjs to pull your list.";
const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ chat_id: chatId, text }),
});

if (!res.ok) {
  throw new Error(`Telegram API failed: ${res.status} ${await res.text()}`);
}
console.log("Sent Telegram notification.");
