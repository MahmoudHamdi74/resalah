import { NextResponse } from "next/server";
import { CalculationMethod, Coordinates, PrayerTimes } from "adhan";
import { CITIES } from "@/data/cities";
export const dynamic = "force-dynamic";
const METHOD_LABEL = "الهيئة المصرية العامة للمساحة";
function cairoDateParts(now = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Cairo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(now);
    const get = (t) => Number(parts.find((p) => p.type === t)?.value);
    const y = get("year"), m = get("month"), d = get("day");
    return { y, m, d, iso: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` };
}
function hijriLabel(now = new Date()) {
    try {
        return new Intl.DateTimeFormat("ar-EG-u-ca-islamic", {
            timeZone: "Africa/Cairo",
            day: "numeric",
            month: "long",
            year: "numeric",
        }).format(now);
    }
    catch {
        return "";
    }
}
function adhanTimes(lat, lon, y, m, d) {
    const coords = new Coordinates(lat, lon);
    const params = CalculationMethod.Egyptian();
    const pt = new PrayerTimes(coords, new Date(Date.UTC(y, m - 1, d, 12)), params);
    const tomorrow = new PrayerTimes(coords, new Date(Date.UTC(y, m - 1, d + 1, 12)), params);
    return { pt, tomorrowFajr: tomorrow.fajr };
}
async function islamicApiTimes(lat, lon, key) {
    try {
        const url = new URL("https://islamicapi.com/api/v1/prayer-time/");
        url.searchParams.set("lat", String(lat));
        url.searchParams.set("lon", String(lon));
        url.searchParams.set("method", "5"); // Egyptian General Authority of Survey
        url.searchParams.set("school", "1"); // Shafi
        url.searchParams.set("api_key", key);
        const res = await fetch(url, { next: { revalidate: 3600 } });
        if (!res.ok)
            return null;
        const json = (await res.json());
        const t = json.data?.times;
        if (!t)
            return null;
        const { iso } = cairoDateParts();
        const toIso = (hhmm) => {
            if (!hhmm)
                return null;
            // IslamicAPI returns local wall times for the coordinates (Egypt).
            // Interpret as Africa/Cairo wall time (UTC+2 year-round since 2023 DST rules
            // may shift; use Intl offset resolution below via a probe date).
            const [hh, mm] = hhmm.split(":").map(Number);
            const probe = new Date(`${iso}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00Z`);
            const cairoHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", hour12: false }).format(probe));
            const offset = ((cairoHour - hh + 36) % 24) - 12; // hours Cairo is ahead of UTC
            return new Date(probe.getTime() - offset * 3600_000).toISOString();
        };
        const fajr = toIso(t.Fajr), sunrise = toIso(t.Sunrise), dhuhr = toIso(t.Dhuhr);
        const asr = toIso(t.Asr), maghrib = toIso(t.Maghrib), isha = toIso(t.Isha);
        if (!fajr || !sunrise || !dhuhr || !asr || !maghrib || !isha)
            return null;
        return { fajr, sunrise, dhuhr, asr, maghrib, isha };
    }
    catch {
        return null;
    }
}
export async function GET(req) {
    const cityId = req.nextUrl.searchParams.get("city") || "cairo";
    const city = CITIES.find((c) => c.id === cityId) || CITIES[0];
    const { y, m, d, iso } = cairoDateParts();
    const { pt, tomorrowFajr } = adhanTimes(city.lat, city.lon, y, m, d);
    let times = {
        fajr: pt.fajr.toISOString(),
        sunrise: pt.sunrise.toISOString(),
        dhuhr: pt.dhuhr.toISOString(),
        asr: pt.asr.toISOString(),
        maghrib: pt.maghrib.toISOString(),
        isha: pt.isha.toISOString(),
    };
    let source = "حساب محلي بمكتبة adhan (طريقة الهيئة المصرية)";
    const key = process.env.ISLAMICAPI_KEY;
    if (key) {
        const remote = await islamicApiTimes(city.lat, city.lon, key);
        if (remote) {
            times = remote;
            source = "IslamicAPI";
        }
    }
    const payload = {
        city: city.id,
        cityName: city.name,
        date: iso,
        hijri: hijriLabel(),
        source,
        method: METHOD_LABEL,
        times,
        tomorrowFajr: tomorrowFajr.toISOString(),
    };
    return NextResponse.json(payload, {
        headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
    });
}
