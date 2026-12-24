"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

function ResultCard({ item }) {
  return (
    <Link href={item.href} className="card block p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold leading-8">{item.title}</h3>
        {item.curated && <span className="chip shrink-0">مختارات رسالة</span>}
      </div>
      <p className="scripture mt-2 line-clamp-3 text-lg">{item.snippet}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span
          className="rounded-full px-3 py-1 font-semibold text-white"
          style={{ background: item.grade.includes("صحيح") ? "#1f7a4d" : "#1f6e8c" }}
        >
          {item.grade}
        </span>
        <span className="muted">{item.attribution}</span>
      </div>
      {item.cats?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {item.cats.map((c) => (
            <span key={c} className="chip text-xs">{c}</span>
          ))}
        </div>
      )}
    </Link>
  );
}

export default function HadithLibrary({ roots, totalCount }) {
  const [query, setQuery] = useState("");
  const [root, setRoot] = useState("");
  const [cat, setCat] = useState("");
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const timer = useRef(null);

  useEffect(() => {
    fetch("/api/hadith?categories=1")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  const subCats = useMemo(() => {
    if (!root || !categories.length) return [];
    const byParent = new Map();
    for (const c of categories) {
      if (c.parent_id != null) {
        const p = String(c.parent_id);
        if (!byParent.has(p)) byParent.set(p, []);
        byParent.get(p).push(c);
      }
    }
    const out = [];
    const walk = (id, depth) => {
      for (const c of byParent.get(String(id)) || []) {
        out.push({ ...c, depth });
        walk(c.id, depth + 1);
      }
    };
    walk(root, 0);
    return out;
  }, [root, categories]);

  const load = (page = 1) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    const effectiveCat = cat || root;
    if (effectiveCat) params.set("cat", effectiveCat);
    params.set("page", String(page));
    fetch(`/api/hadith?${params}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => load(1), 350);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, root, cat]);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث بالمعنى في المكتبة كلها… مثال: الغناء، الموسيقى، الصدقة، بر الوالدين"
          aria-label="بحث في مكتبة الأحاديث"
          className="w-full"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setRoot(""); setCat(""); }}
            className={`chip ${!root ? "active" : ""}`}
          >
            كل التصنيفات
          </button>
          {roots.map((c) => (
            <button
              key={c.id}
              onClick={() => { setRoot(String(c.id)); setCat(""); }}
              className={`chip ${root === String(c.id) ? "active" : ""}`}
            >
              {c.title}
            </button>
          ))}
        </div>
        {root && subCats.length > 0 && (
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            aria-label="تصنيف فرعي"
            className="w-full md:w-auto"
          >
            <option value="">كل فروع هذا التصنيف</option>
            {subCats.map((c) => (
              <option key={c.id} value={c.id}>
                {"— ".repeat(c.depth)}{c.title} ({c.hadeeths_count})
              </option>
            ))}
          </select>
        )}
      </div>

      <p className="muted mb-4 text-sm" aria-live="polite">
        {loading
          ? "جارٍ البحث…"
          : data
            ? `${data.total.toLocaleString("ar-EG")} حديثًا${query.trim() ? ` مطابقًا لبحث «${query.trim()}»` : ""} من مكتبة فيها ${totalCount.toLocaleString("ar-EG")} حديثًا`
            : ""}
      </p>

      {data?.curated?.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-xl font-bold">من مختارات رسالة</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {data.curated.map((item) => <ResultCard key={item.id} item={item} />)}
          </div>
          <h2 className="mb-3 mt-8 text-xl font-bold">من المكتبة الكاملة</h2>
        </div>
      )}

      {!loading && data && data.items.length === 0 ? (
        <div className="card muted p-8 text-center">لا يوجد حديث مطابق لبحثك بعد. جرّب كلمة أخرى أو تصنيفًا مختلفًا.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {(data?.items || []).map((item) => <ResultCard key={item.id} item={item} />)}
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button className="chip" disabled={data.page <= 1} onClick={() => load(data.page - 1)}>السابق</button>
          <span className="muted text-sm">
            صفحة {data.page.toLocaleString("ar-EG")} من {data.pages.toLocaleString("ar-EG")}
          </span>
          <button className="chip" disabled={data.page >= data.pages} onClick={() => load(data.page + 1)}>التالي</button>
        </div>
      )}
    </div>
  );
}
