// مكتبة موسوعة الأحاديث النبوية (HadeethEnc) — بيانات ثابتة مستوردة حرفيًا،
// تُقرأ على الخادم فقط ولا تُرسل كاملة إلى المتصفح.
import categoriesData from "@/data/enc/categories.json";
import indexData from "@/data/enc/index.json";
import detailsData from "@/data/enc/details.json";
import { ITEMS } from "@/data/content";
import { normalizeArabic, searchScore } from "@/lib/search";

export const ENC_META = indexData.meta;
export const ENC_CATEGORIES = categoriesData;
export const ENC_INDEX = indexData.items;
const DETAILS = detailsData;
const CAT_BY_ID = new Map(ENC_CATEGORIES.map((c) => [String(c.id), c]));

// أبناء كل تصنيف (للفلترة تشمل الفروع).
const CHILDREN = new Map();
for (const c of ENC_CATEGORIES) {
  if (c.parent_id != null) {
    const p = String(c.parent_id);
    if (!CHILDREN.has(p)) CHILDREN.set(p, []);
    CHILDREN.get(p).push(String(c.id));
  }
}
export function categoryDescendants(id) {
  const out = new Set([String(id)]);
  const stack = [String(id)];
  while (stack.length) {
    for (const child of CHILDREN.get(stack.pop()) || []) {
      if (!out.has(child)) { out.add(child); stack.push(child); }
    }
  }
  return out;
}
export function rootCategories() {
  return ENC_CATEGORIES.filter((c) => c.parent_id == null);
}
export function categoryTitle(id) {
  return CAT_BY_ID.get(String(id))?.title || "";
}
// مسار التصنيف من الجذر إلى الفرع.
export function categoryPath(id) {
  const path = [];
  let cur = CAT_BY_ID.get(String(id));
  while (cur) {
    path.unshift(cur);
    cur = cur.parent_id != null ? CAT_BY_ID.get(String(cur.parent_id)) : null;
  }
  return path;
}

export function getEncHadith(id) {
  const d = DETAILS[String(id)];
  if (!d) return null;
  const idx = ENC_INDEX.find((i) => i.id === String(id));
  return { ...d, id: String(id), title: idx?.title || "", cats: idx?.cats || [] };
}

export function relatedEnc(id, limit = 6) {
  const self = ENC_INDEX.find((i) => i.id === String(id));
  if (!self) return [];
  const leafCats = new Set(self.cats.map(String));
  return ENC_INDEX
    .filter((i) => i.id !== self.id)
    .map((i) => ({ i, shared: i.cats.filter((c) => leafCats.has(String(c))).length }))
    .filter((r) => r.shared > 0)
    .sort((a, b) => b.shared - a.shared || Number(a.i.id) - Number(b.i.id))
    .slice(0, limit)
    .map((r) => r.i);
}

// ربط عنصر مختار (حديث/سنة) بحديثه في المكتبة بمطابقة نصية موحّدة.
let normTextCache = null;
export function findEncMatch(item) {
  if (item.hadeethencId && DETAILS[String(item.hadeethencId)]) return String(item.hadeethencId);
  if (!normTextCache) {
    normTextCache = ENC_INDEX.map((i) => ({ id: i.id, norm: normalizeArabic(DETAILS[i.id]?.text || "") }));
  }
  const t = normalizeArabic(item.text || "");
  if (t.length < 25) return null;
  const hit = normTextCache.find((e) => e.norm.includes(t) || t.includes(e.norm.slice(0, 120)));
  return hit ? hit.id : null;
}

const PAGE_SIZE = 24;
export function searchLibrary({ q = "", cat = "", page = 1 } = {}) {
  const query = (q || "").trim();
  let pool = ENC_INDEX;
  if (cat) {
    const allowed = categoryDescendants(cat);
    pool = pool.filter((i) => i.cats.some((c) => allowed.has(String(c))));
  }
  let scored;
  if (query) {
    scored = pool
      .map((i) => ({
        i,
        score: searchScore(
          {
            title: i.title,
            keywords: i.cats.map(categoryTitle).join(" "),
            category: i.cats.map(categoryTitle).join(" "),
            text: DETAILS[i.id]?.text || "",
            explanation: DETAILS[i.id]?.explanation || "",
            source: DETAILS[i.id]?.attribution || "",
          },
          query,
          { synonymsInText: true }
        ),
      }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || Number(a.i.id) - Number(b.i.id));
  } else {
    scored = pool.map((i) => ({ i, score: 0 }));
  }

  // المختارات المطابقة تظهر أولًا في نتائج البحث (روابطها القديمة محفوظة).
  let curated = [];
  if (query && !cat) {
    curated = ITEMS.filter((i) => i.kind === "hadith")
      .map((i) => ({ i, score: searchScore(i, query) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((r) => ({
        id: `curated-${r.i.slug}`,
        title: r.i.title,
        grade: r.i.grade,
        attribution: r.i.source,
        snippet: r.i.text,
        href: `/hadith/${r.i.slug}`,
        curated: true,
        cats: [],
      }));
  }

  const total = scored.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const p = Math.min(Math.max(1, page), pages);
  const items = scored.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE).map(({ i }) => ({
    id: i.id,
    title: i.title,
    grade: i.grade,
    attribution: DETAILS[i.id]?.attribution || "",
    snippet: (DETAILS[i.id]?.text || "").slice(0, 220),
    href: `/hadith/enc/${i.id}`,
    cats: i.cats.slice(0, 3).map(categoryTitle).filter(Boolean),
  }));
  return {
    total,
    page: p,
    pages,
    pageSize: PAGE_SIZE,
    curated: p === 1 ? curated : [],
    items,
    meta: ENC_META,
  };
}
