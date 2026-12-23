import { ITEMS } from "@/data/content";
import { ItemList } from "@/components/ItemViews";
export default function SunnahPage() {
    return (<div>
      <h1 className="text-3xl font-bold">السنن</h1>
      <p className="muted mt-2 leading-7">
        سنن نبوية مفصّلة بدليلها ومصدرها ودرجتها، وشرح كلماتها، وتطبيق عملي مقترح من عندنا منفصل عن النص.
      </p>
      <div className="mt-6">
        <ItemList items={ITEMS.filter((i) => i.kind === "sunnah")} base="/sunnah" emptyText="لا توجد سنة مطابقة لبحثك بعد."/>
      </div>
    </div>);
}
