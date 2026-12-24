import Link from "next/link";
import { ITEMS } from "@/data/content";
import { ItemCard } from "@/components/ItemViews";
import HadithLibrary from "@/components/HadithLibrary";
import { rootCategories, ENC_META } from "@/lib/enc";

export default function HadithPage() {
  const curated = ITEMS.filter((i) => i.kind === "hadith");
  return (
    <div>
      <h1 className="text-3xl font-bold">الأحاديث</h1>
      <p className="muted mt-2 leading-7">
        مكتبة كاملة من {ENC_META.unique.toLocaleString("ar-EG")} حديثًا صحيحًا وحسنًا من موسوعة
        الأحاديث النبوية (hadeethenc.com)، كل حديث بنصه الحرفي ومصدره ودرجته وشرحه.
        ابحث بالمعنى أو تصفّح بالتصنيفات.
      </p>
      <div className="mt-6">
        <HadithLibrary roots={rootCategories()} totalCount={ENC_META.unique} />
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">مختارات رسالة</h2>
        <p className="muted mt-2 leading-7">
          {curated.length.toLocaleString("ar-EG")} حديثًا مختارًا بعناوين ووسوم وتطبيقات عملية
          من إعدادنا، وهي التي تصل في الإشعارات اليومية.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {curated.map((item) => (
            <ItemCard key={item.slug} item={item} base="/hadith" />
          ))}
        </div>
        <p className="muted mt-6 text-sm">
          مصدر المكتبة والمختارات:{" "}
          <Link href="/sources" className="accent font-semibold underline underline-offset-4">
            صفحة مصادرنا
          </Link>
        </p>
      </section>
    </div>
  );
}
