import Link from "next/link";
import { notFound } from "next/navigation";
import { ITEMS } from "@/data/content";
import { ItemDetail } from "@/components/ItemViews";
import { findEncMatch } from "@/lib/enc";
export function generateStaticParams() {
    return ITEMS.filter((i) => i.kind === "sunnah").map((i) => ({ slug: i.slug }));
}
export default async function SunnahDetail({ params }) {
    const { slug } = await params;
    const item = ITEMS.find((i) => i.slug === slug && i.kind === "sunnah");
    if (!item)
        notFound();
    const encId = findEncMatch(item);
    return (<>
      <ItemDetail item={item} backHref="/sunnah" backLabel="كل السنن"/>
      {encId && (
        <p className="mx-auto mt-4 max-w-3xl text-sm">
          <Link href={`/hadith/enc/${encId}`} className="accent font-semibold underline underline-offset-4">
            حديث هذه السنة في مكتبة موسوعة الأحاديث الكاملة ←
          </Link>
        </p>
      )}
    </>);
}
