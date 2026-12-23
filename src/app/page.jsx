"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import PrayerCard from "@/components/PrayerCard";
import { GradeBadge } from "@/components/ItemViews";
import { DAILY_ITEM_SLUG, ITEMS } from "@/data/content";
import surahs from "@/data/surahs.json";
import { cairoToday } from "@/lib/prayer";
export default function HomePage() {
    const daily = ITEMS.find((i) => i.slug === DAILY_ITEM_SLUG) || ITEMS[0];
    const [streak, setStreak] = useState(0);
    const [doneToday, setDoneToday] = useState(false);
    const [count, setCount] = useState(0);
    const [lastRead, setLastRead] = useState(null);
    useEffect(() => {
        try {
            const s = JSON.parse(localStorage.getItem("resalah-streak") || "{}");
            setStreak(s.count || 0);
            setDoneToday(s.last === cairoToday());
            setCount(Number(localStorage.getItem("resalah-tasbih-count") || 0));
            const lr = localStorage.getItem("resalah-last-read");
            if (lr)
                setLastRead(JSON.parse(lr));
        }
        catch { }
    }, []);
    const markDone = () => {
        if (doneToday)
            return;
        const next = streak + 1;
        setStreak(next);
        setDoneToday(true);
        localStorage.setItem("resalah-streak", JSON.stringify({ count: next, last: cairoToday() }));
    };
    const bump = () => {
        const next = count + 1;
        setCount(next);
        localStorage.setItem("resalah-tasbih-count", String(next));
    };
    const lastSurah = lastRead ? surahs.find((s) => s.id === lastRead.surah) : null;
    return (<div className="flex flex-col gap-5">
      <PrayerCard />

      <section className="card p-6" aria-label="سنة وحديث اليوم">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">حديث اليوم — {daily.title}</h2>
          <span className="chip">سلسلة التطبيق: {streak} يوم</span>
        </div>
        <p className="scripture mt-4 text-2xl">{daily.text}</p>
        <GradeBadge grade={daily.grade} source={daily.source}/>
        <p className="mt-4 leading-8">{daily.explanation}</p>
        <div className="mt-4 rounded-2xl border p-4" style={{ background: "var(--accent-soft)", borderColor: "var(--border)" }}>
          <div className="font-bold">تطبيق عملي</div>
          <p className="muted mt-0.5 text-xs">اقتراح تطبيقي من عندنا، ليس حديثًا ولا فتوى.</p>
          <p className="mt-2 leading-8">{daily.application}</p>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button onClick={bump} className="rounded-full px-6 py-3 text-lg font-bold text-white transition active:scale-95" style={{ background: "var(--accent)" }} aria-label="عدّاد التسبيح">
            سبّح — {count}
          </button>
          <button onClick={() => {
            setCount(0);
            localStorage.setItem("resalah-tasbih-count", "0");
        }} className="chip">
            تصفير العدّاد
          </button>
          <button onClick={markDone} disabled={doneToday} className="rounded-full px-6 py-3 font-bold transition disabled:opacity-60" style={{
            background: doneToday ? "var(--accent-soft)" : "#1f7a4d",
            color: doneToday ? "var(--accent)" : "#fff",
        }}>
            {doneToday ? "أحسنت، طبّقتها اليوم ✓" : "طبّقتها اليوم"}
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="اختصارات سريعة">
        {[
            { href: "/quran", title: "القرآن الكريم", desc: "اقرأ بالرسم العثماني" },
            { href: "/azkar", title: "الأذكار والأدعية", desc: "بعدّاد لكل ذكر" },
            { href: "/sunnah", title: "السنن", desc: "سنة اليوم بتفصيلها" },
            { href: "/notifications", title: "الإشعارات", desc: "تذكير يومي وأذان" },
        ].map((s) => (<Link key={s.href} href={s.href} className="card block p-5 transition hover:shadow-md">
            <div className="text-lg font-bold">{s.title}</div>
            <div className="muted mt-1 text-sm">{s.desc}</div>
          </Link>))}
      </section>

      {lastRead && lastSurah && (<Link href={`/quran/${lastRead.surah}`} className="card block p-5 transition hover:shadow-md">
          <div className="muted text-sm">تابع القراءة من حيث توقفت</div>
          <div className="mt-1 text-xl font-bold">
            سورة {lastSurah.name} — الآية {lastRead.ayah}
          </div>
        </Link>)}
    </div>);
}
