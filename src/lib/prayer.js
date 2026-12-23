export const PRAYER_NAMES = {
    fajr: "الفجر",
    sunrise: "الشروق",
    dhuhr: "الظهر",
    asr: "العصر",
    maghrib: "المغرب",
    isha: "العشاء",
};
export const PRAYER_ORDER = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
export function formatCairoTime(iso) {
    return new Intl.DateTimeFormat("ar-EG", {
        timeZone: "Africa/Cairo",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(new Date(iso));
}
export function cairoToday() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}
export function nextPrayer(data, now = new Date()) {
    for (const key of PRAYER_ORDER) {
        const at = new Date(data.times[key]);
        if (at.getTime() > now.getTime())
            return { key, at, isTomorrow: false };
    }
    return { key: "fajr", at: new Date(data.tomorrowFajr), isTomorrow: true };
}
export function currentPeriod(data, now = new Date()) {
    let current = "isha";
    for (const key of PRAYER_ORDER) {
        if (new Date(data.times[key]).getTime() <= now.getTime())
            current = key;
    }
    return current;
}
export function isNight(data, now = new Date()) {
    if (!data) {
        const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", hour12: false }).format(now));
        return h >= 18 || h < 5;
    }
    const t = now.getTime();
    return t >= new Date(data.times.maghrib).getTime() || t < new Date(data.times.fajr).getTime();
}
export function countdownText(target, now = new Date()) {
    const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
