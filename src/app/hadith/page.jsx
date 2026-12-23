import { ITEMS } from "@/data/content";
import { ItemList } from "@/components/ItemViews";
export default function HadithPage() {
    return (<div>
      <h1 className="text-3xl font-bold">الأحاديث</h1>
      <p className="muted mt-2 leading-7">
        أحاديث صحيحة وحسنة فقط، كل حديث بمصدره ودرجته وراويه، وشرح من إعدادنا منفصل عن النص.
      </p>
      <div className="mt-6">
        <ItemList items={ITEMS.filter((i) => i.kind === "hadith")} base="/hadith" emptyText="لا يوجد حديث مطابق لبحثك بعد."/>
      </div>
    </div>);
}
