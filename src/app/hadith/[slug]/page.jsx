import { notFound } from "next/navigation";
import { ITEMS } from "@/data/content";
import { ItemDetail } from "@/components/ItemViews";
export function generateStaticParams() {
    return ITEMS.filter((i) => i.kind === "hadith" || i.kind === "dua").map((i) => ({ slug: i.slug }));
}
export default async function HadithDetail({ params }) {
    const { slug } = await params;
    const item = ITEMS.find((i) => i.slug === slug && (i.kind === "hadith" || i.kind === "dua"));
    if (!item)
        notFound();
    return <ItemDetail item={item} backHref="/hadith" backLabel="كل الأحاديث"/>;
}
