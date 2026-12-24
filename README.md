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

## المتغيرات البيئية

انسخ `.env.example` إلى `.env.local` محليًّا، وعلى Vercel ضعها في
Project ← Settings ← Environment Variables:

- `ISLAMICAPI_KEY` (اختياري): مفتاح IslamicAPI لمواقيت الصلاة (خادم فقط).
  بدونه تُحسب المواقيت محليًّا بمكتبة `adhan` بنفس الطريقة المصرية.
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` و`VAPID_PRIVATE_KEY` و`VAPID_SUBJECT`:
  مفاتيح Web Push (`npx web-push generate-vapid-keys`). المفتاح العام آمن
  للعرض، والخاص خادم فقط ولا يُرفع إلى Git أبدًا.
- `DATABASE_URL`: رابط Postgres لحفظ اشتراكات الإشعارات. بدونه ترد نقاط
  الاشتراك بـ `{ stored: false, reason: "no-database" }` ويعمل الموقع
  بالإشعارات داخل الصفحة فقط.
- `CRON_SECRET`: سر حماية نقاط `/api/cron/*`. Vercel Cron يرسله تلقائيًّا
  في ترويسة `Authorization: Bearer <CRON_SECRET>`.

## إشعارات Web Push والموقع مغلق (مجاني بالكامل)

1. **قاعدة البيانات:** من Vercel ← مشروعك ← Storage ← Create Database ←
   **Neon Postgres** (الخطة المجانية) واربطها بالمشروع؛ سيُضاف
   `DATABASE_URL` تلقائيًّا. الجداول (`push_subscriptions` و`push_send_log`)
   تُنشأ تلقائيًّا عند أول اشتراك.
2. **مفاتيح VAPID و`CRON_SECRET`:** ضع القيم في Environment Variables على
   Vercel ثم أعد النشر (Redeploy).
3. **رسائل اليوم الثلاث:** `vercel.json` فيه ثلاث مهام Cron يومية
   تستدعي `/api/cron/daily?slot=morning|noon|evening`:
   الصباح `0 5 * * *` UTC (07:00 القاهرة شتاءً — سنة/حديث اليوم)،
   الظهر `0 11 * * *` UTC (13:00 — حديث قصير)،
   المساء `0 17 * * *` UTC (19:00 — دعاء نبوي أو ذكر مسائي).
   المحتوى بالتدوير الحتمي بالتاريخ من العناصر الموثّقة فقط، بمصدر
   ودرجة ورابط لصفحته، ولكل خانة مفتاح تشغيل/إيقاف مستقل في صفحة
   الإشعارات. ملحوظتان بصراحة: خطة Hobby تنفّذ كل مهمة مرة واحدة
   يوميًّا وبدقة داخل الساعة المحددة لا في دقيقتها بالضبط، والتوقيت
   الصيفي يزحزح المواعيد ساعة (تصبح 08:00/14:00/20:00) لأن جدولة
   Vercel بـ UTC. منع التكرار بمفتاح (خانة + تاريخ) في `push_send_log`.
4. **تنبيه الأذان (كل دقيقة):** يحتاج Cron خارجي مجاني لأن Hobby لا يسمح
   بأكثر من مرة يوميًّا. على [cron-job.org](https://cron-job.org) (حساب
   مجاني) أنشئ مهمتين كل دقيقة:
   - `GET https://<your-domain>/api/cron/prayer` مع ترويسة
     `x-cron-secret: <CRON_SECRET>` (أو أضف `?secret=<CRON_SECRET>` للرابط).
   - اختياري لدقة الدقيقة في الخانات الثلاث:
     `GET https://<your-domain>/api/cron/daily?slot=morning&checkTime=1`
     (وكذلك noon/evening) بنفس الترويسة كل دقيقة.
   الإرسال محمي من التكرار بسجل `push_send_log`، والاشتراكات المنتهية
   (404/410) تُحذف تلقائيًّا.

## المصادر

انظر صفحة «مصادرنا» في الموقع. القرآن من مشروع تنزيل (Tanzil) بالرسم العثماني حرفيًّا،
والأحاديث والسنن والأدعية صحيح وحسن فقط مع المصدر والدرجة، والأذكار على منهج حصن المسلم
مع تتبّع كل ذكر إلى مصدره.

## البنية

- `src/app/` — الصفحات: اليوم، القرآن، السنن، الأحاديث، الأذكار والأدعية، مصادرنا، الإشعارات
- `src/app/api/prayer-times/` — وكيل مواقيت الصلاة (IslamicAPI أو حساب محلي)
- `src/app/api/push/` — اشتراك/إلغاء/تفضيلات Web Push
- `src/app/api/cron/` — إشعار اليوم وتنبيه الأذان (محمي بـ `CRON_SECRET`)
- `src/lib/push-db.js` و`src/lib/push-send.js` — تخزين الاشتراكات والإرسال
- `src/data/content.js` — المحتوى الموثّق وقواعد مصادره
- `public/data/quran-uthmani.json` — نص القرآن من تنزيل
- `public/sw.js` — Service Worker للعمل دون اتصال والإشعارات
