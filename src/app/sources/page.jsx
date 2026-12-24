import React from "react";
import { ENC_META } from "@/lib/enc";
const SOURCES = [
    {
        title: "القرآن الكريم",
        body: "النص بالرسم العثماني من مشروع تنزيل (Tanzil Quran Text, Uthmani)، منقول حرفيًّا كما هو دون أي تعديل أو إعادة كتابة يدوية، مع ذكر المصدر كما تشترط رخصته.",
        link: "https://tanzil.net",
        linkLabel: "tanzil.net",
    },
    {
        title: "الأحاديث والسنن والأدعية النبوية",
        body: `مكتبة الأحاديث مستوردة كاملة من موسوعة الأحاديث النبوية (HadeethEnc) بتاريخ ${ENC_META.importedAt}: ${ENC_META.unique.toLocaleString("ar-EG")} حديثًا فريدًا في ${ENC_META.categories.toLocaleString("ar-EG")} تصنيفًا، بالنص والشرح والدرجة والتخريج كما في الموسوعة دون أي تعديل، مع إسنادها إليها في كل صفحة. استُبعد حديثان فقط لأن درجتهما في الموسوعة تتضمن ضعفًا صريحًا. لا ننشر إلا الصحيح والحسن بدرجاتهما المؤهلة كما وردت، ولا ننقل من مواقع أو تطبيقات غير موثّقة.`,
        link: "https://hadeethenc.com",
        linkLabel: "hadeethenc.com",
    },
    {
        title: "الأذكار",
        body: "على منهج كتاب «حصن المسلم»، لكن كل ذكر يُتتبَّع إلى حديثه الأصلي ومصدره ودرجته قبل نشره، ولا يُنسخ من مدونة أو تطبيق.",
    },
    {
        title: "مواقيت الصلاة",
        body: "بطريقة الهيئة المصرية العامة للمساحة وبتوقيت القاهرة المحلي. تُجلب من IslamicAPI عند توفر مفتاح الخادم، وإلا تُحسب محليًّا بمكتبة adhan بنفس الطريقة، ويظهر مصدر المواقيت في بطاقة الصلاة دائمًا.",
        link: "https://islamicapi.com",
        linkLabel: "islamicapi.com",
    },
];
const RULES = [
    "قائمة مصادر مغلقة ومعلنة: لا يدخل نص إلى الموقع من خارجها.",
    "الصحيح والحسن فقط — الضعيف والموضوع مستبعدان تمامًا، والدرجة ظاهرة دائمًا.",
    "النص الشرعي منقول كما في مصدره، ولا يكتبه الذكاء الاصطناعي ولا يعيد صياغته.",
    "الشرح والتطبيق العملي كلامنا نحن، يُعرض منفصلًا عن النص ومُعلَّمًا بوضوح أنه ليس نصًّا ولا فتوى.",
    "كل محتوى جديد يمر بمراجعة بشرية قبل النشر، والإشعارات لا تستخدم إلا محتوى معتمدًا.",
];
export default function SourcesPage() {
    return (<div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">مصادرنا</h1>
      <p className="mt-3 leading-8">
        أهم ما في «رسالة» أن تثق فيما تقرأ. لذلك مصادرنا قليلة ومعلنة، وكل نص في الموقع تعرف من أين جاء وما درجته.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        {SOURCES.map((s) => (<section key={s.title} className="card p-6">
            <h2 className="text-xl font-bold">{s.title}</h2>
            <p className="mt-2 leading-8">{s.body}</p>
            {s.link && (<a href={s.link} target="_blank" rel="noreferrer" className="accent mt-2 inline-block font-semibold underline underline-offset-4" dir="ltr">
                {s.linkLabel}
              </a>)}
          </section>))}
      </div>

      <section className="card mt-6 p-6">
        <h2 className="text-xl font-bold">قواعد النشر عندنا</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 leading-8">
          {RULES.map((r) => (<li key={r}>{r}</li>))}
        </ul>
      </section>

      <section className="mt-6 rounded-3xl border p-6" style={{ background: "var(--accent-soft)", borderColor: "var(--border)" }}>
        <h2 className="text-xl font-bold">وجدت خطأ؟</h2>
        <p className="mt-2 leading-8">
          إن وجدت نصًّا يخالف مصدره أو درجة غير دقيقة، فإبلاغنا عنه أمانة. راسلنا بذكر اسم الصفحة والنص، وسنراجع
          المصدر ونصحح فورًا إن ثبت الخطأ.
        </p>
      </section>
    </div>);
}
