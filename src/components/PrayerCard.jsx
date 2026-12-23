"use client";
import React, { useEffect, useState } from "react";
import { useApp } from "./Providers";
import { PRAYER_NAMES, PRAYER_ORDER, countdownText, currentPeriod, formatCairoTime, nextPrayer, } from "@/lib/prayer";
import { CITIES } from "@/data/cities";
const PERIOD_STYLE = {
    fajr: { bg: "linear-gradient(160deg,#2b2a6b 0%,#6b4a8f 55%,#e8875a 100%)", label: "أفق الفجر" },
    sunrise: { bg: "linear-gradient(160deg,#7ec4e2 0%,#cfe8f2 60%,#f2d492 100%)", label: "الشروق والضحى" },
    dhuhr: { bg: "linear-gradient(160deg,#2f8fc4 0%,#7ec4e2 70%,#dff2fa 100%)", label: "سماء الظهر الصافية" },
    asr: { bg: "linear-gradient(160deg,#c47b3a 0%,#e0a458 60%,#f2d492 100%)", label: "دفء العصر" },
    maghrib: { bg: "linear-gradient(160deg,#e8875a 0%,#b3546e 55%,#4a3a6b 100%)", label: "غروب المغرب" },
    isha: { bg: "linear-gradient(160deg,#081830 0%,#0b1f3a 60%,#17375e 100%)", label: "ليل العشاء" },
};
export default function PrayerCard() {
    const { times, now, city, setCity } = useApp();
    const [preview, setPreview] = useState(null);
    useEffect(() => {
        if (!preview)
            return;
        const id = setTimeout(() => setPreview(null), 5000);
        return () => clearTimeout(id);
    }, [preview]);
    if (!times) {
        return <div className="card p-6 text-center muted">جارٍ تحميل مواقيت الصلاة…</div>;
    }
    const next = nextPrayer(times, now);
    const period = preview ?? currentPeriod(times, now);
    const style = PERIOD_STYLE[period];
    const darkText = period === "sunrise" || period === "dhuhr";
    return (<section className="relative overflow-hidden rounded-3xl p-6 shadow-lg transition-all duration-700" style={{ background: style.bg, color: darkText ? "#10233b" : "#f5f7fa" }} aria-label="مواقيت الصلاة">
      {period === "isha" && (<>
          {Array.from({ length: 26 }, (_, i) => (<span key={i} className="star" style={{ left: `${(i * 41) % 100}%`, top: `${(i * 29) % 60}%`, width: 2, height: 2, animationDelay: `${(i % 7) * 0.4}s` }}/>))}
          <span className="absolute rounded-full" style={{ top: 22, insetInlineEnd: 30, width: 40, height: 40, boxShadow: "10px 5px 0 0 #e8f1f8", transform: "rotate(-18deg)" }}/>
        </>)}
      {(period === "dhuhr" || period === "sunrise" || period === "asr") && (<span className="absolute rounded-full" style={{
                top: period === "dhuhr" ? -46 : 18,
                insetInlineEnd: 44,
                width: 110,
                height: 110,
                background: "radial-gradient(circle,#fff7d6 0%,#ffd97a 45%,rgba(255,201,92,0) 72%)",
            }}/>)}

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-sm opacity-85">
            {preview ? `معاينة ألوان ${PRAYER_NAMES[preview]}` : style.label} — {times.hijri}
          </div>
          <h1 className="mt-1 text-3xl font-bold">
            {PRAYER_NAMES[next.key]}
            {next.isTomorrow ? " غدًا" : ""} بعد{" "}
            <span className="tabular-nums" dir="ltr">{countdownText(next.at, now)}</span>
          </h1>
          <div className="mt-1 opacity-90">
            {formatCairoTime(next.at.toISOString())} — بتوقيت القاهرة المحلي
          </div>
        </div>
        <label className="text-sm">
          <span className="mb-1 block opacity-85">المدينة</span>
          <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="اختيار المدينة">
            {CITIES.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
          </select>
        </label>
      </div>

      <div className="relative mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {PRAYER_ORDER.map((key) => {
            const active = key === next.key && !next.isTomorrow;
            return (<button key={key} onClick={() => setPreview(preview === key ? null : key)} className="rounded-2xl px-2 py-3 text-center transition" style={{
                    background: active ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.14)",
                    outline: preview === key ? "2px solid rgba(255,255,255,.8)" : "none",
                    backdropFilter: "blur(4px)",
                }} title={`معاينة ألوان وقت ${PRAYER_NAMES[key]}`}>
              <div className="text-sm font-semibold">{PRAYER_NAMES[key]}</div>
              <div className="mt-0.5 text-sm tabular-nums">{formatCairoTime(times.times[key])}</div>
            </button>);
        })}
      </div>

      <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 text-xs opacity-85">
        <span>{times.method} — المصدر: {times.source}</span>
        {preview && (<button onClick={() => setPreview(null)} className="underline underline-offset-4">
            رجوع للآن
          </button>)}
      </div>
    </section>);
}
