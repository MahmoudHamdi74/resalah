"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useApp } from "@/components/Providers";
import { PRAYER_NAMES, PRAYER_ORDER, formatCairoTime } from "@/lib/prayer";
import { DAILY_ITEM_SLUG, ITEMS } from "@/data/content";
const SLOTS = [
    { key: "morning", label: "إشعار الصباح", time: "07:00", desc: "سنة أو حديث اليوم" },
    { key: "noon", label: "إشعار الظهر", time: "13:00", desc: "حديث قصير" },
    { key: "evening", label: "إشعار المساء", time: "19:00", desc: "دعاء نبوي أو ذكر مسائي" },
];
const DEFAULTS = {
    dailyEnabled: true,
    dailyTime: "07:00",
    slots: { morning: true, noon: true, evening: true },
    adhan: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
};
function urlBase64ToUint8Array(base64) {
    const padding = "=".repeat((4 - (base64.length % 4)) % 4);
    const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(b64);
    return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}
export default function NotificationsPage() {
    const { times, now, city } = useApp();
    const [permission, setPermission] = useState("default");
    const [settings, setSettings] = useState(DEFAULTS);
    const [message, setMessage] = useState("");
    const [pushState, setPushState] = useState(""); // stored | no-database | unsupported | ""
    const daily = ITEMS.find((i) => i.slug === DAILY_ITEM_SLUG) || ITEMS[0];
    useEffect(() => {
        if ("Notification" in window)
            setPermission(Notification.permission);
        try {
            const saved = localStorage.getItem("resalah-notif-settings");
            if (saved) {
                const parsed = JSON.parse(saved);
                setSettings({
                    ...DEFAULTS, ...parsed,
                    slots: { ...DEFAULTS.slots, ...(parsed.slots || {}) },
                    adhan: { ...DEFAULTS.adhan, ...(parsed.adhan || {}) },
                });
            }
        }
        catch { }
    }, []);
    const save = (next) => {
        setSettings(next);
        localStorage.setItem("resalah-notif-settings", JSON.stringify(next));
        syncPrefs(next);
    };
    const syncPrefs = async (prefs) => {
        if (!("serviceWorker" in navigator) || !("PushManager" in window))
            return;
        try {
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.getSubscription();
            if (!sub)
                return;
            const res = await fetch("/api/push/prefs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ endpoint: sub.endpoint, city, prefs }),
            });
            if (res.status === 404)
                await subscribePush(prefs);
            else {
                const data = await res.json().catch(() => null);
                if (data?.stored)
                    setPushState("stored");
                else if (data?.reason === "no-database")
                    setPushState("no-database");
            }
        }
        catch { }
    };
    // مزامنة المدينة والتفضيلات مع الخادم عند تغيير المدينة أو فتح الصفحة بإذن ممنوح
    useEffect(() => {
        if (permission === "granted")
            syncPrefs(settings);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [city, permission]);
    const enable = async () => {
        if (!("Notification" in window)) {
            setMessage("هذا المتصفح لا يدعم الإشعارات.");
            return;
        }
        const result = await Notification.requestPermission();
        setPermission(result);
        if (result === "granted") {
            setMessage("تم تفعيل الإشعارات.");
            await subscribePush();
        }
        else if (result === "denied") {
            setMessage("الإشعارات محظورة من إعدادات المتصفح — فعّلها من أيقونة القفل بجوار العنوان ثم أعد المحاولة.");
        }
    };
    const subscribePush = async (prefs = settings) => {
        const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!vapid || !("serviceWorker" in navigator) || !("PushManager" in window)) {
            setPushState("unsupported");
            return;
        }
        try {
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(vapid),
            });
            const res = await fetch("/api/push/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ subscription: sub.toJSON(), city, prefs }),
            });
            const data = await res.json().catch(() => null);
            if (data?.stored) {
                setPushState("stored");
                setMessage("تم تفعيل الإشعارات وحفظ اشتراكك — ستصلك حتى والموقع مغلق.");
            }
            else if (data?.reason === "no-database") {
                setPushState("no-database");
                if (data?.note)
                    setMessage(data.note);
            }
        }
        catch {
            setMessage("تعذّر إتمام الاشتراك في الإشعارات، حاول مرة أخرى.");
        }
    };
    const unsubscribePush = async () => {
        try {
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.getSubscription();
            if (sub) {
                await fetch("/api/push/subscribe", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ endpoint: sub.endpoint }),
                }).catch(() => undefined);
                await sub.unsubscribe();
            }
            setPushState("");
            setMessage("تم إلغاء اشتراك الإشعارات والموقع مغلق. يمكنك إعادة التفعيل في أي وقت.");
        }
        catch {
            setMessage("تعذّر إلغاء الاشتراك، حاول مرة أخرى.");
        }
    };
    const test = async () => {
        if (permission !== "granted") {
            await enable();
            return;
        }
        const title = "رسالة — حديث اليوم";
        const options = {
            body: daily.text,
            icon: "/icons/icon-192.png",
            dir: "rtl",
            lang: "ar",
        };
        try {
            const reg = await navigator.serviceWorker.ready;
            await reg.showNotification(title, options);
        }
        catch {
            new Notification(title, options);
        }
        setMessage("أُرسل إشعار تجريبي — انظر أعلى الشاشة أو مركز الإشعارات.");
    };
    // In-page scheduling while the site is open.
    useEffect(() => {
        if (permission !== "granted" || !times)
            return;
        const timers = [];
        const schedule = (at, title, body) => {
            const delay = at.getTime() - Date.now();
            if (delay <= 0 || delay > 24 * 3600_000)
                return;
            timers.push(setTimeout(async () => {
                try {
                    const reg = await navigator.serviceWorker.ready;
                    await reg.showNotification(title, { body, icon: "/icons/icon-192.png", dir: "rtl", lang: "ar" });
                }
                catch {
                    new Notification(title, { body, icon: "/icons/icon-192.png" });
                }
            }, delay));
        };
        for (const slot of SLOTS) {
            if (!settings.slots[slot.key])
                continue;
            const [hh, mm] = slot.time.split(":").map(Number);
            const at = new Date();
            at.setHours(hh, mm, 0, 0);
            if (at.getTime() <= Date.now())
                at.setDate(at.getDate() + 1);
            schedule(at, `رسالة — ${slot.desc}`, daily.text);
        }
        for (const key of PRAYER_ORDER) {
            if (settings.adhan[key]) {
                schedule(new Date(times.times[key]), `حان وقت ${PRAYER_NAMES[key]}`, `${times.cityName} — بتوقيت القاهرة`);
            }
        }
        return () => timers.forEach(clearTimeout);
    }, [permission, settings, times, daily.text]);
    const nextScheduled = useMemo(() => {
        if (!times)
            return null;
        const upcoming = [];
        for (const slot of SLOTS) {
            if (!settings.slots[slot.key])
                continue;
            const [hh, mm] = slot.time.split(":").map(Number);
            const at = new Date(now);
            at.setHours(hh, mm, 0, 0);
            if (at.getTime() <= now.getTime())
                at.setDate(at.getDate() + 1);
            upcoming.push({ label: slot.label, at });
        }
        for (const key of PRAYER_ORDER) {
            if (settings.adhan[key]) {
                const at = new Date(times.times[key]);
                if (at.getTime() > now.getTime())
                    upcoming.push({ label: `أذان ${PRAYER_NAMES[key]}`, at });
            }
        }
        upcoming.sort((a, b) => a.at.getTime() - b.at.getTime());
        return upcoming[0] || null;
    }, [settings, times, now]);
    const statusLabel = permission === "granted" ? "مفعّلة ✓" : permission === "denied" ? "محظورة من المتصفح" : "غير مفعّلة بعد";
    return (<div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">الإشعارات</h1>
      <p className="muted mt-2 leading-7">
        ثلاث رسائل في اليوم — صباحًا وظهرًا ومساءً — وتذكير عند دخول وقت الصلاة، بمحتوى معتمد من مصادرنا فقط.
      </p>

      <section className="card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">إشعارات المتصفح</h2>
            <p className="muted mt-1 text-sm">الحالة الآن: {statusLabel}{pushState === "stored" ? " — والاشتراك محفوظ على الخادم، تصلك الإشعارات والموقع مغلق" : pushState === "no-database" ? " — تعمل والموقع مفتوح، وحفظ الاشتراك للموقع المغلق ينتظر قاعدة بيانات الاستضافة" : ""}</p>
          </div>
          <div className="flex gap-2">
            {permission !== "granted" && (<button onClick={enable} className="rounded-full px-5 py-2.5 font-bold text-white" style={{ background: "var(--accent)" }}>
                فعّل الإشعارات
              </button>)}
            <button onClick={test} className="chip">إشعار تجريبي</button>
            {permission === "granted" && pushState === "stored" && (<button onClick={unsubscribePush} className="chip">إلغاء الاشتراك</button>)}
          </div>
        </div>
        {message && <p className="accent mt-3 text-sm font-medium">{message}</p>}
        {nextScheduled && permission === "granted" && (<p className="muted mt-3 text-sm">
            الإشعار القادم: {nextScheduled.label} — {formatCairoTime(nextScheduled.at.toISOString())} بتوقيت القاهرة
          </p>)}
      </section>

      <section className="card mt-4 p-6">
        <h2 className="text-xl font-bold">رسائل اليوم الثلاث</h2>
        <p className="muted mt-1 text-sm">بتوقيت القاهرة، وكل رسالة بمصدرها ودرجتها. فعّل أو أوقف كل واحدة لوحدها.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {SLOTS.map((slot) => (<label key={slot.key} className="card flex items-center justify-between gap-2 p-3">
              <span>
                <span className="block font-bold">{slot.label}</span>
                <span className="muted block text-xs">{slot.time} — {slot.desc}</span>
              </span>
              <input type="checkbox" checked={settings.slots[slot.key]} onChange={(e) => { const slots = { ...settings.slots, [slot.key]: e.target.checked }; save({ ...settings, slots, dailyEnabled: slots.morning }); }} className="h-5 w-5" aria-label={slot.label}/>
            </label>))}
        </div>
      </section>

      <section className="card mt-4 p-6">
        <h2 className="text-xl font-bold">تنبيه الأذان</h2>
        <p className="muted mt-1 text-sm">اختر الصلوات التي تريد تنبيهًا عند دخول وقتها{times ? ` — ${times.cityName}` : ""}.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PRAYER_ORDER.map((key) => (<label key={key} className="card flex items-center justify-between gap-2 p-3">
              <span>
                <span className="block font-bold">{PRAYER_NAMES[key]}</span>
                {times && <span className="muted block text-xs">{formatCairoTime(times.times[key])}</span>}
              </span>
              <input type="checkbox" checked={settings.adhan[key]} onChange={(e) => save({ ...settings, adhan: { ...settings.adhan, [key]: e.target.checked } })} className="h-5 w-5" aria-label={`تنبيه أذان ${PRAYER_NAMES[key]}`}/>
            </label>))}
        </div>
      </section>

      <section className="mt-4 rounded-3xl border p-6" style={{ background: "var(--accent-soft)", borderColor: "var(--border)" }}>
        <h2 className="text-lg font-bold">ملحوظة صريحة</h2>
        <p className="mt-2 leading-8">
          عند تفعيل الإشعارات يُحفظ اشتراكك على الخادم (مدينتك وتفضيلاتك فقط، بدون حساب أو بيانات شخصية) فتصلك
          رسائل اليوم الثلاث وتنبيه الأذان حتى والموقع مغلق تمامًا. وعلى آيفون: ثبّت الموقع على الشاشة الرئيسية أولًا
          (مشاركة ← إضافة إلى الشاشة الرئيسية) ثم فعّل الإشعارات من داخله.
        </p>
      </section>
    </div>);
}
