"use client";
import React, { useEffect, useState } from "react";
import { AZKAR, ITEMS } from "@/data/content";
import { GradeBadge, ItemCard } from "@/components/ItemViews";
import { cairoToday } from "@/lib/prayer";
import { searchItems } from "@/lib/search";
function DhikrCard({ item, ayahText }) {
    const storageKey = `resalah-dhikr-${item.id}-${cairoToday()}`;
    const [count, setCount] = useState(0);
    useEffect(() => {
        setCount(Number(localStorage.getItem(storageKey) || 0));
    }, [storageKey]);
    const bump = () => {
        const next = Math.min(item.repeat, count + 1);
        setCount(next);
        localStorage.setItem(storageKey, String(next));
        if (next === item.repeat && navigator.vibrate)
            navigator.vibrate(60);
    };
    const done = count >= item.repeat;
    const text = item.text || ayahText || "جارٍ تحميل النص من القرآن…";
    return (<div className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-bold">{item.title}</h3>
        <span className="chip">يُقال {item.repeat} {item.repeat === 1 ? "مرة" : "مرات"}</span>
      </div>
      <p className="scripture mt-3 text-xl">{text}</p>
      <GradeBadge grade={item.grade} source={item.source}/>
      <div className="mt-4 flex items-center gap-3">
        <button onClick={bump} disabled={done} className="rounded-full px-6 py-3 text-lg font-bold text-white transition active:scale-95 disabled:opacity-70" style={{ background: done ? "#1f7a4d" : "var(--accent)" }} aria-label={`عدّاد ${item.title}`}>
          {done ? "تم ✓" : `${count} / ${item.repeat}`}
        </button>
        <button className="chip" onClick={() => {
            setCount(0);
            localStorage.setItem(storageKey, "0");
        }}>
          إعادة
        </button>
        <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: "var(--accent-soft)" }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${(count / item.repeat) * 100}%`, background: "var(--accent)" }}/>
        </div>
      </div>
    </div>);
}
export default function AzkarPage() {
    const [tab, setTab] = useState("azkar");
    const [query, setQuery] = useState("");
    const [quran, setQuran] = useState(null);
    useEffect(() => {
        fetch("/data/quran-uthmani.json")
            .then((r) => r.json())
            .then((d) => setQuran(d.surahs))
            .catch(() => undefined);
    }, []);
    const ayahText = (item) => {
        if (!item.ayahRef || !quran)
            return undefined;
        const verses = quran[String(item.ayahRef.surah)] || [];
        return verses.slice(item.ayahRef.ayah - 1, item.ayahRef.ayahTo || item.ayahRef.ayah).join(" ");
    };
    return (<div>
      <h1 className="text-3xl font-bold">الأذكار والأدعية</h1>
      <p className="muted mt-2 leading-7">
        أذكار على منهج «حصن المسلم»، كل ذكر بمصدره ودرجته وعدّاد له، وأدعية نبوية موثّقة.
      </p>
      <div className="mt-5 flex gap-2">
        <button onClick={() => setTab("azkar")} className={`chip ${tab === "azkar" ? "active" : ""}`}>الأذكار</button>
        <button onClick={() => setTab("duas")} className={`chip ${tab === "duas" ? "active" : ""}`}>الأدعية النبوية</button>
      </div>

      <div className="mt-5">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث بالمعنى… مثال: النوم، الاستغفار، العافية" className="min-w-56 w-full" aria-label="بحث في الأذكار والأدعية"/>
      </div>
      {tab === "azkar" ? (AZKAR.map((section) => {
            const items = searchItems(section.items.map((i) => ({ ...i, category: section.section, text: i.text || "" })), query);
            if (items.length === 0) return null;
            return (<section key={section.section} className="mt-7">
            <h2 className="mb-3 text-xl font-bold">{section.section}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (<DhikrCard key={item.id} item={item} ayahText={ayahText(item)}/>))}
            </div>
          </section>);
          })) : (<div className="mt-7 grid gap-4 md:grid-cols-2">
          {searchItems(ITEMS.filter((i) => i.kind === "dua"), query).map((item) => (<ItemCard key={item.slug} item={item} base="/hadith"/>))}
        </div>)}
      <p className="muted mt-6 text-sm">
        تُستكمل الأذكار قسمًا قسمًا بعد تتبّع كل ذكر إلى مصدره ودرجته — لا ننسخ من تطبيقات أو مدونات.
      </p>
    </div>);
}
