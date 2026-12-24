import Link from "next/link";
import { notFound } from "next/navigation";
import { getEncHadith, relatedEnc, categoryPath, ENC_INDEX } from "@/lib/enc";
import { GradeBadge } from "@/components/ItemViews";

export const dynamicParams = true;
export const revalidate = 86400;

export default async function EncHadithDetail({ params }) {
  const { id } = await params;
  const h = getEncHadith(id);
  if (!h) notFound();
  const related = relatedEnc(id);
  const paths = h.cats.slice(0, 4).map((c) => categoryPath(c));
  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/hadith" className="accent text-sm font-semibold">→ مكتبة الأحاديث</Link>
      <h1 className="mt-3 text-3xl font-bold leading-snug">{h.title}</h1>
      <div className="card mt-5 p-6">
        <p className="scripture text-2xl">{h.text}</p>
        <GradeBadge grade={h.grade} source={h.attribution + " — موسوعة الأحاديث النبوية hadeethenc.com"} />
      </div>

      {h.explanation && (
        <section className="card mt-4 p-6">
          <h2 className="text-xl font-bold">الشرح</h2>
          <p className="muted mt-1 text-xs">شرح موسوعة الأحاديث النبوية، منقول كما هو.</p>
          <p className="mt-3 leading-8">{h.explanation}</p>
          {h.benefits?.length > 0 && (
            <>
              <h3 className="mt-5 font-bold">فوائد</h3>
              <ul className="mt-2 list-inside list-disc space-y-1 leading-8">
                {h.benefits.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </>
          )}
          {h.words?.length > 0 && (
            <>
              <h3 className="mt-5 font-bold">شرح الكلمات</h3>
              <ul className="mt-2 list-inside list-disc space-y-1 leading-8">
                {h.words.map((w) => (
                  <li key={w.word}><strong>{w.word}:</strong> {w.meaning}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {paths.length > 0 && (
        <section className="card mt-4 p-6">
          <h2 className="text-xl font-bold">تصنيفاته في الموسوعة</h2>
          <ul className="mt-3 space-y-2 leading-8">
            {paths.map((path, i) => (
              <li key={i} className="muted">
                {path.map((c) => c.title).join(" ← ")}
              </li>
            ))}
          </ul>
          {h.reference && <p className="muted mt-4 text-sm">مرجع الشرح: {h.reference}</p>}
          <p className="muted mt-2 text-sm">
            النص والشرح والدرجة من موسوعة الأحاديث النبوية (hadeethenc.com) دون تعديل.
          </p>
        </section>
      )}

      {related.length > 0 && (
        <section className="card mt-4 p-6">
          <h2 className="text-xl font-bold">أحاديث ذات صلة</h2>
          <div className="mt-3 flex flex-col gap-2">
            {related.map((r) => (
              <Link key={r.id} href={`/hadith/enc/${r.id}`} className="chip">
                {r.title}
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
