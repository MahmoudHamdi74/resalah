import webpush from "web-push";
import { CalculationMethod, Coordinates, PrayerTimes } from "adhan";
import { CITIES } from "@/data/cities";
import { AZKAR, ITEMS } from "@/data/content";
import { PRAYER_NAMES, PRAYER_ORDER } from "@/lib/prayer";
import {
  claimSend,
  dbConfigured,
  deleteSubscription,
  listSubscriptions,
} from "@/lib/push-db";

/** إرسال Web Push والموقع مغلق — VAPID + web-push، بدون أي خدمة مدفوعة. */

export function vapidConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
  );
}

let vapidReady = false;
function configureVapid() {
  if (!vapidConfigured()) return false;
  if (!vapidReady) {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || "mailto:resalah@example.com",
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
    vapidReady = true;
  }
  return true;
}

export function cairoDateString(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(now);
}

export function cairoTimeString(now = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

/**
 * عنصر اليوم (سنة أو حديث) بتدوير حتمي حسب التاريخ: نفس العنصر لكل
 * المشتركين في اليوم نفسه، ويتغير كل يوم، من المحتوى الموثّق فقط.
 */
export function dailyItemForDate(dateStr, items = ITEMS) {
  const pool = items.filter((i) => i.kind === "sunnah" || i.kind === "hadith");
  const days = Math.floor(Date.parse(`${dateStr}T00:00:00Z`) / 86400000);
  return pool[((days % pool.length) + pool.length) % pool.length];
}

/** نافذة استحقاق تنبيه الصلاة: 6 دقائق لتناسب جدولة كل 5 دقائق وتأخيرها. */
export const PRAYER_WINDOW_MS = 6 * 60000;

/** الصلوات التي دخل وقتها خلال النافذة الأخيرة. */
export function duePrayers(times, now = new Date(), windowMs = PRAYER_WINDOW_MS) {
  return PRAYER_ORDER.filter((key) => {
    const at = times[key] instanceof Date ? times[key] : new Date(times[key]);
    const diff = now.getTime() - at.getTime();
    return diff >= 0 && diff < windowMs;
  });
}

/**
 * هل توجد صلاة مستحقة الآن في أي مدينة مدعومة؟ بوابة الاستدعاء دون سر:
 * خارج النافذة لا يُرسل شيء، وداخلها الإرسال مستحق أصلًا ومحمي بمنع
 * التكرار لكل مشترك/صلاة/يوم، فلا يستطيع أي مستدعٍ إلا تحفيز المستحق مرة.
 */
export function prayerWindowOpen(now = new Date()) {
  return CITIES.some((city) => duePrayers(cityPrayerTimes(city.id, now).times, now).length > 0);
}

export function cityPrayerTimes(cityId, now = new Date()) {
  const city = CITIES.find((c) => c.id === cityId) || CITIES[0];
  const [y, m, d] = cairoDateString(now).split("-").map(Number);
  const pt = new PrayerTimes(
    new Coordinates(city.lat, city.lon),
    new Date(Date.UTC(y, m - 1, d, 12)),
    CalculationMethod.Egyptian()
  );
  return {
    city,
    times: {
      fajr: pt.fajr,
      sunrise: pt.sunrise,
      dhuhr: pt.dhuhr,
      asr: pt.asr,
      maghrib: pt.maghrib,
      isha: pt.isha,
    },
  };
}

async function sendOne(sub, payload) {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload),
      { TTL: 3600 }
    );
    return "sent";
  } catch (err) {
    if (err?.statusCode === 404 || err?.statusCode === 410) {
      await deleteSubscription(sub.endpoint).catch(() => undefined);
      return "expired";
    }
    return "failed";
  }
}

function notReady() {
  if (!dbConfigured()) return { ok: false, stored: false, reason: "no-database" };
  if (!configureVapid()) return { ok: false, reason: "no-vapid" };
  return null;
}


/** خانات الإشعارات اليومية الثلاث بتوقيت القاهرة. */
export const NOTIFICATION_SLOTS = {
  morning: { time: "07:00", label: "الصباح" },
  noon: { time: "13:00", label: "الظهر" },
  evening: { time: "19:00", label: "المساء" },
};

function dayNumber(dateStr) {
  return Math.floor(Date.parse(`${dateStr}T00:00:00Z`) / 86400000);
}
function rotate(pool, seed) {
  return pool[((seed % pool.length) + pool.length) % pool.length];
}

/** مجمّعات محتوى كل خانة من العناصر الموثّقة فقط. */
export function slotPools(items = ITEMS, azkar = AZKAR) {
  const eveningAzkar = (azkar.find((s) => s.section.includes("المساء"))?.items || [])
    .filter((i) => i.text)
    .map((i) => ({ ...i, slug: `azkar-${i.id}`, kind: "azkar" }));
  return {
    morning: items.filter((i) => i.kind === "sunnah" || i.kind === "hadith"),
    noon: items.filter((i) => i.kind === "hadith" && i.text.length <= 320),
    evening: [...items.filter((i) => i.kind === "dua"), ...eveningAzkar],
  };
}

/**
 * محتوى الخانات الثلاث ليوم معيّن بتدوير حتمي بالتاريخ، مع إزاحة مختلفة
 * لكل خانة واستبعاد ما اختير في خانة سابقة حتى لا يتكرر عنصر في اليوم.
 */
export function slotItemsForDate(dateStr, items = ITEMS, azkar = AZKAR) {
  const pools = slotPools(items, azkar);
  const days = dayNumber(dateStr);
  const used = new Set();
  const pick = (pool, seed) => {
    let item = rotate(pool, seed);
    let guard = 0;
    while (used.has(item.slug) && guard < pool.length) {
      seed += 1; guard += 1; item = rotate(pool, seed);
    }
    used.add(item.slug);
    return item;
  };
  return {
    morning: pick(pools.morning, days),
    noon: pick(pools.noon, days * 7 + 3),
    evening: pick(pools.evening, days * 13 + 5),
  };
}

/**
 * هل الخانة مفعّلة لهذا المشترك؟ التوافق مع التفضيلات القديمة:
 * dailyEnabled=false يعني إيقاف اليومي كله، وغياب slots يعني الخانات
 * الثلاث مفعّلة (الافتراضي الجديد) ما لم يوقفها المستخدم صراحة.
 */
export function slotEnabled(prefs = {}, slot) {
  const slots = prefs.slots || {};
  if (slots[slot] !== undefined) return slots[slot] !== false;
  if (prefs.dailyEnabled === false) return false;
  return true;
}

export function slotPayload(slot, item) {
  const kindLabel =
    slot === "morning"
      ? item.kind === "sunnah" ? "سنة اليوم" : "حديث اليوم"
      : slot === "noon"
        ? "حديث قصير"
        : item.kind === "dua" ? "دعاء نبوي" : "ذكر المساء";
  const url =
    item.kind === "sunnah" ? `/sunnah/${item.slug}`
    : item.kind === "azkar" ? "/azkar"
    : `/hadith/${item.slug}`;
  return {
    title: `رسالة — ${kindLabel}: ${item.title}`,
    body: `${item.text}\n(${item.source} — ${item.grade})`,
    url,
  };
}

/**
 * إرسال خانة واحدة (صباح/ظهر/مساء). مع checkTime لا يرسل إلا في دقيقة
 * الخانة بتوقيت القاهرة (للصباح يحترم وقت المستخدم القديم dailyTime).
 * منع التكرار بمفتاح يشمل الخانة والتاريخ.
 */
export async function sendSlot(slot, { checkTime = false, now = new Date() } = {}) {
  if (!NOTIFICATION_SLOTS[slot]) return { ok: false, error: "unknown-slot" };
  const blocked = notReady();
  if (blocked) return blocked;
  const dateStr = cairoDateString(now);
  const item = slotItemsForDate(dateStr)[slot];
  const payload = slotPayload(slot, item);
  const subs = await listSubscriptions();
  const hhmm = cairoTimeString(now);
  let sent = 0, skipped = 0, expired = 0, failed = 0;
  for (const sub of subs) {
    const prefs = sub.prefs || {};
    if (!slotEnabled(prefs, slot)) { skipped++; continue; }
    if (checkTime) {
      const at = slot === "morning" ? prefs.dailyTime || "07:00" : NOTIFICATION_SLOTS[slot].time;
      if (at !== hhmm) { skipped++; continue; }
    }
    if (!(await claimSend(sub.endpoint, `slot-${slot}`, dateStr))) { skipped++; continue; }
    const r = await sendOne(sub, payload);
    if (r === "sent") sent++;
    else if (r === "expired") expired++;
    else failed++;
  }
  return { ok: true, slot, date: dateStr, item: item.slug, total: subs.length, sent, skipped, expired, failed };
}

/**
 * إشعار اليوم — توافقًا مع المسار القديم: هو خانة الصباح نفسها.
 */
export async function sendDaily(opts = {}) {
  return sendSlot("morning", opts);
}

/** تنبيه الأذان لمن دخل وقت صلاته في مدينته خلال نافذة الاستحقاق. */
export async function sendPrayerReminders({ now = new Date() } = {}) {
  const blocked = notReady();
  if (blocked) return blocked;
  const dateStr = cairoDateString(now);
  const subs = await listSubscriptions();
  const byCity = new Map();
  let sent = 0, skipped = 0, expired = 0, failed = 0;
  for (const sub of subs) {
    if (!byCity.has(sub.city)) byCity.set(sub.city, cityPrayerTimes(sub.city, now));
    const { city, times } = byCity.get(sub.city);
    const due = duePrayers(times, now);
    if (!due.length) { skipped++; continue; }
    const adhan = (sub.prefs || {}).adhan || {};
    for (const key of due) {
      const enabled = adhan[key] !== undefined ? adhan[key] : key !== "sunrise";
      if (!enabled) { skipped++; continue; }
      if (!(await claimSend(sub.endpoint, "prayer", `${dateStr}:${key}`))) { skipped++; continue; }
      const r = await sendOne(sub, {
        title: `حان وقت ${PRAYER_NAMES[key]}`,
        body: `${city.name} — بتوقيت القاهرة`,
        url: "/",
      });
      if (r === "sent") sent++;
      else if (r === "expired") expired++;
      else failed++;
    }
  }
  return { ok: true, date: dateStr, total: subs.length, sent, skipped, expired, failed };
}

/** حماية نقاط الـ cron: Bearer أو x-cron-secret أو ?secret= */
export function cronAuthorized(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get("authorization") || "";
  if (auth === `Bearer ${secret}`) return true;
  if (req.headers.get("x-cron-secret") === secret) return true;
  return req.nextUrl.searchParams.get("secret") === secret;
}
