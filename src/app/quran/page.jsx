"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import surahs from "@/data/surahs.json";
export default function QuranPage() {
    const [query, setQuery] = useState("");
    const filtered = useMemo(() => surahs.filter((s) => query.trim() === "" ||
        s.name.includes(query.trim()) ||
        s.tname.toLowerCase().includes(query.trim().toLowerCase()) ||
        String(s.id) === query.trim()), [query]);
    return (<div>
      <h1 className="text-3xl font-bold">القرآن الكريم</h1>
      <p className="muted mt-2 leading-7">
        النص بالرسم العثماني من مشروع تنزيل (Tanzil)، منقول حرفيًّا دون أي تعديل.{" "}
        <a href="https://tanzil.net" target="_blank" rel="noreferrer" className="accent font-semibold underline underline-offset-4">
          tanzil.net
        </a>
      </p>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث باسم السورة أو رقمها…" className="mt-5 w-full" aria-label="بحث في السور"/>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => (<Link key={s.id} href={`/quran/${s.id}`} className="card flex items-center gap-4 p-4 transition hover:shadow-md">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ background: "var(--accent)" }}>
              {s.id}
            </span>
            <span>
              <span className="block text-lg font-bold">سورة {s.name}</span>
              <span className="muted block text-sm">
                {s.type} — {s.ayahs} آية
              </span>
            </span>
          </Link>))}
      </div>
      {filtered.length === 0 && <div className="card muted mt-5 p-8 text-center">لا توجد سورة بهذا الاسم.</div>}
    </div>);
}
