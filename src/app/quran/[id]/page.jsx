"use client";
import React, { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import surahs from "@/data/surahs.json";
let cache = null;
export default function SurahPage({ params }) {
    const { id } = use(params);
    const surahId = Number(id);
    const meta = surahs.find((s) => s.id === surahId);
    const [data, setData] = useState(cache);
    const [fontSize, setFontSize] = useState(30);
    const [readerNight, setReaderNight] = useState(false);
    const [bookmark, setBookmark] = useState(null);
    const [error, setError] = useState("");
    useEffect(() => {
        if (cache)
            return;
        fetch("/data/quran-uthmani.json")
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
            .then((d) => {
            cache = d;
            setData(d);
        })
            .catch(() => setError("تعذر تحميل نص القرآن. تحقق من الاتصال ثم أعد المحاولة."));
    }, []);
    useEffect(() => {
        const fs = Number(localStorage.getItem("resalah-quran-font") || 30);
        if (fs >= 20 && fs <= 48)
            setFontSize(fs);
        setReaderNight(localStorage.getItem("resalah-quran-night") === "1");
        const bm = localStorage.getItem(`resalah-bookmark-${surahId}`);
        if (bm)
            setBookmark(Number(bm));
    }, [surahId]);
    const ayahs = useMemo(() => data?.surahs[String(surahId)] || [], [data, surahId]);
    if (!meta)
        return <div className="card p-8 text-center">سورة غير موجودة.</div>;
    const saveBookmark = (ayah) => {
        setBookmark(ayah);
        localStorage.setItem(`resalah-bookmark-${surahId}`, String(ayah));
        localStorage.setItem("resalah-last-read", JSON.stringify({ surah: surahId, ayah }));
    };
    return (<div className="mx-auto max-w-3xl">
      <Link href="/quran" className="accent text-sm font-semibold">→ كل السور</Link>
      <h1 className="mt-3 text-center text-3xl font-bold">سورة {meta.name}</h1>
      <p className="muted mt-1 text-center text-sm">{meta.type} — {meta.ayahs} آية</p>

      <div className="card mt-5 flex flex-wrap items-center justify-center gap-3 p-4">
        <button className="chip" onClick={() => { const v = Math.max(20, fontSize - 2); setFontSize(v); localStorage.setItem("resalah-quran-font", String(v)); }}>
          أ−
        </button>
        <span className="muted text-sm">حجم الخط {fontSize}</span>
        <button className="chip" onClick={() => { const v = Math.min(48, fontSize + 2); setFontSize(v); localStorage.setItem("resalah-quran-font", String(v)); }}>
          أ+
        </button>
        <button className={`chip ${readerNight ? "active" : ""}`} onClick={() => {
            const v = !readerNight;
            setReaderNight(v);
            localStorage.setItem("resalah-quran-night", v ? "1" : "0");
        }}>
          وضع ليلي للقراءة
        </button>
        {bookmark && (<a href={`#ayah-${bookmark}`} className="chip">علامتي: الآية {bookmark}</a>)}
      </div>

      <article className="mt-5 rounded-3xl border p-6 sm:p-10" style={readerNight
            ? { background: "#081830", color: "#f5f7fa", borderColor: "#24466e" }
            : { background: "var(--surface)", borderColor: "var(--border)" }}>
        {error && <p className="text-center">{error}</p>}
        {!data && !error && <p className="muted text-center">جارٍ تحميل نص السورة…</p>}
        {ayahs.length > 0 && (<p className="scripture text-justify" style={{ fontSize, lineHeight: 2.3 }}>
            {ayahs.map((text, i) => (<span key={i} id={`ayah-${i + 1}`}>
                <button onClick={() => saveBookmark(i + 1)} title="حفظ علامة عند هذه الآية" className="rounded px-0.5 text-right align-baseline transition hover:opacity-80" style={bookmark === i + 1 ? { background: "rgba(79,163,196,.25)" } : undefined}>
                  {text}
                </button>{" "}
                <span className="accent" style={{ fontSize: fontSize * 0.62 }}>
                  ﴿{i + 1}﴾
                </span>{" "}
              </span>))}
          </p>)}
        <p className="muted mt-8 border-t pt-4 text-center text-xs" style={{ borderColor: "var(--border)" }}>
          النص العثماني من مشروع تنزيل (Tanzil) — منقول حرفيًّا دون تعديل.{" "}
          <a href="https://tanzil.net" target="_blank" rel="noreferrer" className="accent underline underline-offset-4">
            tanzil.net
          </a>{" "}
          — اضغط أي آية لحفظ علامة عندها.
        </p>
      </article>

      <div className="mt-5 flex justify-between">
        {surahId > 1 ? (<Link href={`/quran/${surahId - 1}`} className="chip">→ سورة {surahs[surahId - 2].name}</Link>) : <span />}
        {surahId < 114 && (<Link href={`/quran/${surahId + 1}`} className="chip">سورة {surahs[surahId].name} ←</Link>)}
      </div>
    </div>);
}
