"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ITEMS } from "@/data/content";
export function GradeBadge({ grade, source }) {
    return (<div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="rounded-full px-3 py-1 font-semibold text-white" style={{ background: grade === "صحيح" ? "#1f7a4d" : "#1f6e8c" }}>
        {grade}
      </span>
      <span className="muted">{source}</span>
    </div>);
}
export function ItemCard({ item, base }) {
    return (<Link href={`${base}/${item.slug}`} className="card block p-5 transition hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-bold">{item.title}</h3>
        <span className="chip">{item.category}</span>
      </div>
      <p className="scripture mt-3 text-xl">{item.text}</p>
      <GradeBadge grade={item.grade} source={item.source}/>
    </Link>);
}
export function ItemList({ items, base, emptyText }) {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("الكل");
    const categories = useMemo(() => ["الكل", ...Array.from(new Set(items.map((i) => i.category)))], [items]);
    const filtered = items.filter((i) => (category === "الكل" || i.category === category) &&
        (query.trim() === "" || i.title.includes(query) || i.text.includes(query)));
    return (<div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في العنوان أو النص…" className="min-w-56 flex-1" aria-label="بحث"/>
        {categories.map((c) => (<button key={c} onClick={() => setCategory(c)} className={`chip ${category === c ? "active" : ""}`}>
            {c}
          </button>))}
      </div>
      {filtered.length === 0 ? (<div className="card muted p-8 text-center">{emptyText}</div>) : (<div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (<ItemCard key={item.slug} item={item} base={base}/>))}
        </div>)}
      <p className="muted mt-6 text-sm">
        المحتوى يُضاف تدريجيًّا بعد التحقق من المصدر والدرجة — لا ننشر إلا الصحيح والحسن، ولا ننقل من مواقع غير موثّقة.
      </p>
    </div>);
}
export function ItemDetail({ item, backHref, backLabel }) {
    return (<article className="mx-auto max-w-3xl">
      <Link href={backHref} className="accent text-sm font-semibold">→ {backLabel}</Link>
      <h1 className="mt-3 text-3xl font-bold">{item.title}</h1>
      <div className="card mt-5 p-6">
        <p className="scripture text-2xl">{item.text}</p>
        {item.narrator && <p className="muted mt-3 text-sm">الراوي: {item.narrator}</p>}
        <GradeBadge grade={item.grade} source={item.source}/>
      </div>

      <section className="card mt-4 p-6">
        <h2 className="text-xl font-bold">الشرح</h2>
        <p className="muted mt-1 text-xs">شرح من إعدادنا لتوضيح المعنى، وليس نصًّا شرعيًّا.</p>
        <p className="mt-3 leading-8">{item.explanation}</p>
        <h3 className="mt-5 font-bold">فوائد</h3>
        <ul className="mt-2 list-inside list-disc space-y-1 leading-8">
          {item.benefits.map((b) => (<li key={b}>{b}</li>))}
        </ul>
      </section>

      <section className="mt-4 rounded-3xl border p-6" style={{ background: "var(--accent-soft)", borderColor: "var(--border)" }}>
        <h2 className="text-xl font-bold">تطبيق عملي اليوم</h2>
        <p className="muted mt-1 text-xs">اقتراح تطبيقي من عندنا، ليس حديثًا ولا فتوى.</p>
        <p className="mt-3 leading-8">{item.application}</p>
      </section>

      {item.related?.length > 0 && (
        <section className="card mt-4 p-6">
          <h2 className="text-xl font-bold">ذو صلة</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {item.related.map((slug) => {
              const rel = ITEMS.find((i) => i.slug === slug);
              if (!rel) return null;
              const href = rel.kind === "sunnah" ? `/sunnah/${rel.slug}` : `/hadith/${rel.slug}`;
              return (<Link key={slug} href={href} className="chip">{rel.title}</Link>);
            })}
          </div>
        </section>
      )}
    </article>);
}
