import { notFound } from "next/navigation";
import { ITEMS } from "@/data/content";
import { ItemDetail } from "@/components/ItemViews";
export function generateStaticParams() {
    return ITEMS.filter((i) => i.kind === "sunnah").map((i) => ({ slug: i.slug }));
}
export default async function SunnahDetail({ params }) {
    const { slug } = await params;
    const item = ITEMS.find((i) => i.slug === slug && i.kind === "sunnah");
    if (!item)
        notFound();
    return <ItemDetail item={item} backHref="/sunnah" backLabel="كل السنن"/>;
}
