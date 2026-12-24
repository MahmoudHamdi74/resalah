// بحث بالمعنى: توحيد عربي + مرادفات + وسوم لكل عنصر.
// الهدف: «الغناء» و«الأغاني» و«الموسيقى» تصل إلى أحاديث المعازف،
// و«الاذكار» بلا همزة تجد «الأذكار»، و«الجمعه» تجد «الجمعة».

export function normalizeArabic(s) {
  return (s || "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "") // التشكيل والتطويل
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

// مجموعات مرادفات: أي كلمة منها تبحث عن باقي المجموعة في الوسوم والعنوان والنص.
const SYNONYM_GROUPS = [
  ["الغناء", "الأغاني", "اغاني", "الموسيقى", "الموسيقا", "المعازف", "الطرب", "آلات الطرب", "العزف", "المزامير", "الجرس", "الطبل", "الدف", "القيثارة", "البيانو"],
  ["الخمر", "المسكر", "الشراب", "السكر", "المخدرات", "الحشيش", "الإدمان"],
  ["الربا", "الفائدة", "الفوائد", "القروض", "الاقتراض", "البنوك"],
  ["الغيبة", "النميمة", "البهتان", "الكلام عن الناس"],
  ["بر الوالدين", "الأم", "الأب", "الوالدة", "الوالد", "أمي", "أبي"],
  ["صلة الرحم", "الأقارب", "العائلة", "الأرحام"],
  ["الصدقة", "التبرع", "الإنفاق", "الصدقات"],
  ["الزكاة", "زكاة المال", "زكاة الفطر"],
  ["الحج", "العمرة", "مكة", "الكعبة", "الحجاج"],
  ["الزواج", "النكاح", "الخطبة", "المهر", "العفة"],
  ["الطلاق", "الخلع"],
  ["الميراث", "الفرائض", "التركة", "الورثة", "الوصية"],
  ["القبر", "الموت", "الجنازة", "البرزخ", "الميت"],
  ["الجنة", "النار", "الآخرة", "يوم القيامة"],
  ["الشيطان", "الوسوسة", "إبليس"],
  ["الملائكة", "جبريل", "الملك"],
  ["الدعاء", "الأدعية", "المناجاة", "الاستجابة"],
  ["الاستغفار", "التوبة", "المغفرة", "الذنوب"],
  ["الصيام", "الصوم", "رمضان", "الإفطار", "السحور"],
  ["الصلاة", "المسجد", "الجماعة", "الأذان"],
  ["الجمعة", "يوم الجمعة"],
  ["النوم", "الاستيقاظ", "الفراش", "الليل"],
  ["السفر", "المسافر", "الرحلة"],
  ["المريض", "المرض", "الشفاء", "العيادة"],
  ["الأذكار", "الذكر", "التسبيح", "التهليل"],
  ["القرآن", "المصحف", "السورة", "الآية", "الحفظ"],
  ["الجار", "الجيران", "الضيف", "الضيوف", "الكرم"],
  ["الكذب", "الصدق", "الأمانة", "النفاق", "المنافق"],
  ["الكبر", "التكبر", "الغرور", "التواضع"],
  ["الرياء", "الإخلاص", "النية", "السمعة"],
  ["الظلم", "الحقوق", "المظالم"],
  ["الحسد", "الغيرة"],
  ["الغضب", "العصبية"],
  ["الطعام", "الأكل", "الشرب", "الماء"],
  ["اللباس", "الملابس", "الثياب", "المظهر"],
  ["الوضوء", "الطهارة", "الغسل", "السواك"],
  ["العلم", "التعلم", "الدراسة"],
  ["الرزق", "المال", "الغنى", "الفقر"],
  ["الهم", "الحزن", "الكرب", "الضيق", "القلق"],
  ["العافية", "الصحة", "الستر"],
];

const SYNONYMS = new Map();
for (const group of SYNONYM_GROUPS) {
  const norm = group.map(normalizeArabic);
  for (const word of norm) {
    if (!SYNONYMS.has(word)) SYNONYMS.set(word, new Set());
    norm.forEach((w) => SYNONYMS.get(word).add(w));
  }
}

function expandQuery(query) {
  const q = normalizeArabic(query);
  const terms = new Set([q]);
  if (SYNONYMS.has(q)) SYNONYMS.get(q).forEach((w) => terms.add(w));
  for (const token of q.split(" ")) {
    if (SYNONYMS.has(token)) SYNONYMS.get(token).forEach((w) => terms.add(w));
  }
  // «الاذكار» تجد «أذكار» وبالعكس.
  for (const t of [...terms]) {
    if (t.startsWith("ال") && t.length > 3) terms.add(t.slice(2));
    else if (!t.includes(" ")) terms.add("ال" + t);
  }
  return [...terms].filter(Boolean);
}

// درجة تطابق عنصر مع بحث: العنوان والوسوم أولًا، ثم التصنيف، ثم النص والشرح.
export function searchScore(item, query, opts = {}) {
  const q = normalizeArabic(query);
  if (!q) return 0;
  const terms = expandQuery(query);
  const title = normalizeArabic(item.title);
  const keywords = normalizeArabic(item.keywords || "");
  const category = normalizeArabic(item.category || item.section || "");
  const text = normalizeArabic(item.text || "");
  const rest = normalizeArabic(
    [item.explanation, item.narrator, item.source, item.virtue].filter(Boolean).join(" ")
  );
  // مطابقة بحدود كلمات حتى لا تطابق «الدف» داخل كلمات أخرى مثلًا.
  const has = (hay, term) =>
    new RegExp(`(^|[^\\u0621-\\u064A])${term.replace(/[.*+?^${"{}"}()|[\]\\]/g, "\\$&")}([^\\u0621-\\u064A]|$)`).test(hay);
  let score = 0;
  for (const term of terms) {
    const exact = term === q;
    if (has(title, term) || title.includes(q) && exact) score = Math.max(score, exact ? 100 : 70);
    else if (has(keywords, term)) score = Math.max(score, exact ? 90 : 65);
    else if (has(category, term)) score = Math.max(score, exact ? 60 : 45);
    // النص والشرح: للعبارة المكتوبة نفسها فقط، لا للمرادفات، حتى لا تتسع النتائج بلا معنى.
    // استثناء مكتبة الموسوعة: المرادف داخل النص بدرجة أقل (الموسيقى ← المعازف).
    else if (exact && text.includes(term)) score = Math.max(score, 40);
    else if (opts.synonymsInText && has(text, term)) score = Math.max(score, 30);
    else if (exact && rest.includes(term)) score = Math.max(score, 20);
  }
  return score;
}

export function searchItems(items, query) {
  if (!normalizeArabic(query)) return items;
  return items
    .map((item, index) => ({ item, index, score: searchScore(item, query) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.item);
}
