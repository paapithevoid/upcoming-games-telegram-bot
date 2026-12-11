const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

if (!token || !chatId) {
  throw new Error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID");
}

const TIMEZONE = "Indian/Maldives";

const GAMES = [
  { title: "Path of Exile 2", meta: "(v1.0 · ARPG)", date: "2026-12-11", label: "11 Dec 2026" },
  { title: "Titan Quest II", meta: "(v1.0 · ARPG)", date: "2027-01-19", label: "19 Jan 2027" },
  { title: "Warhammer 40,000: Dark Heresy", meta: "(CRPG)", date: "2027-01-28", label: "28 Jan 2027" },
  { title: "Metro 2039", meta: "(FPS)", date: "2027-02-04", label: "4 Feb 2027" },
  { title: "Outward 2", meta: "(Early Access · Survival RPG)", date: "2027-02-08", label: "8 Feb 2027" },
  { title: "Tomb Raider: Legacy of Atlantis", meta: "(Action-Adventure)", date: "2027-02-12", label: "12 Feb 2027" },
  { title: "Fable", meta: "(Action RPG)", date: "2027-02-23", label: "23 Feb 2027" },
  { title: "No Rest for the Wicked", meta: "(v1.0 · ARPG)", date: null, label: "March 2027" },
  { title: "Lords of the Fallen II", meta: "(Soulslike)", date: null, label: "Q1 2027" },
  { title: "Grounded 2", meta: "(v1.0 · Survival)", date: null, label: "2027" },
  { title: "Clockwork Revolution", meta: "(Action RPG)", date: null, label: "2027" },
  { title: "Blight: Survival", meta: "(Survival Horror)", date: null, label: "TBA" },
];

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const now = new Date();

// Get today's YYYY-MM-DD in Maldives Time (UTC+5)
const mvtDateStr = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(now);

const [curYear, curMonth, curDay] = mvtDateStr.split("-").map(Number);
const todayUtc = Date.UTC(curYear, curMonth - 1, curDay);

const lines = GAMES.map(({ title, meta, date, label }) => {
  if (!date) {
    return `• <b>${title}</b> ${meta} — ${label}`;
  }

  const [year, month, day] = date.split("-").map(Number);
  const targetUtc = Date.UTC(year, month - 1, day);
  const diffDays = Math.round((targetUtc - todayUtc) / MS_PER_DAY);

  if (diffDays > 0) {
    return `• <b>${title}</b> ${meta} — <b>${diffDays}d</b> · ${label}`;
  }
  if (diffDays === 0) {
    return `• <b>${title}</b> ${meta} — <b>Out Today!</b> · ${label}`;
  }
  return `• <b>${title}</b> ${meta} — <b>Released</b> (${Math.abs(diffDays)}d ago) · ${label}`;
});

const dateHeader = now.toLocaleDateString("en-GB", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: TIMEZONE,
});

const text = `🎮 Upcoming PC Games — ${dateHeader}\n\n${lines.join("\n")}`;

const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    chat_id: chatId,
    text,
    parse_mode: "HTML",
  }),
});

if (!res.ok) {
  throw new Error(`Telegram API failed: ${res.status} ${await res.text()}`);
}

console.log("Sent Telegram notification.");