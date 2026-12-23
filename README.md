# رسالة — Resalah

موقع ديني (PWA) — Next.js بـ JavaScript (JSX) يجمع القرآن الكريم والسنن والأحاديث والأذكار والأدعية من مصادر موثّقة معلنة،
مع مواقيت الصلاة بتوقيت مصر (طريقة الهيئة المصرية العامة للمساحة) وإشعارات يومية.

## التشغيل محليًا (PowerShell)

```powershell
Set-Location 'E:\projects\Resalah'
npm install
npm run dev
```

ثم افتح http://localhost:3000

للنسخة الإنتاجية:

```powershell
npm run build
npm run start
```

## المتغيرات البيئية (اختيارية)

انسخ `.env.example` إلى `.env.local` واملأ ما تحتاجه:

- `ISLAMICAPI_KEY`: مفتاح IslamicAPI لمواقيت الصلاة (خادم فقط، لا يصل للمتصفح).
  بدونه تُحسب المواقيت محليًّا بمكتبة `adhan` بنفس الطريقة المصرية.
- مفاتيح VAPID لإشعارات Web Push عند النشر على استضافة:
  `npx web-push generate-vapid-keys`

## المصادر

انظر صفحة «مصادرنا» في الموقع. القرآن من مشروع تنزيل (Tanzil) بالرسم العثماني حرفيًّا،
والأحاديث والسنن والأدعية صحيح وحسن فقط مع المصدر والدرجة، والأذكار على منهج حصن المسلم
مع تتبّع كل ذكر إلى مصدره.

## البنية

- `src/app/` — الصفحات: اليوم، القرآن، السنن، الأحاديث، الأذكار والأدعية، مصادرنا، الإشعارات
- `src/app/api/prayer-times/` — وكيل مواقيت الصلاة (IslamicAPI أو حساب محلي)
- `src/app/api/push/subscribe/` — هيكل اشتراك Web Push
- `src/data/content.ts` — المحتوى الموثّق وقواعد مصادره
- `public/data/quran-uthmani.json` — نص القرآن من تنزيل
- `public/sw.js` — Service Worker للعمل دون اتصال والإشعارات
