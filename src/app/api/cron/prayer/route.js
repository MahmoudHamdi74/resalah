import { NextResponse } from "next/server";
import { cronAuthorized, prayerWindowOpen, sendPrayerReminders } from "@/lib/push-send";

export const dynamic = "force-dynamic";

/**
 * تنبيه الأذان: يُستدعى كل 5 دقائق من GitHub Actions
 * (.github/workflows/prayer-notifications.yml) لأن Vercel Hobby لا يكفي.
 *
 * بالسر (CRON_SECRET): يعمل كما هو للاختبار.
 * دون سر: مقبول فقط عندما تكون صلاة مستحقة فعلًا خلال نافذة 6 دقائق
 * في مدينة مدعومة، والإرسال محمي بمنع تكرار لكل مشترك/صلاة/يوم، فلا
 * يستطيع أي مستدعٍ إلا تحفيز إرسال مستحق أصلًا مرة واحدة. خارج
 * النافذة يرجع فورًا دون أي إرسال أو لمس لقاعدة البيانات.
 */
let lastUnauthRun = 0;

export async function GET(req) {
  if (!cronAuthorized(req)) {
    const now = new Date();
    if (!prayerWindowOpen(now)) {
      return NextResponse.json({ ok: true, due: false });
    }
    // حدّ من الإساءة: تشغيل غير مصرح واحد كل 50 ثانية لكل نسخة خادم.
    if (now.getTime() - lastUnauthRun < 50000) {
      return NextResponse.json({ ok: true, due: true, throttled: true });
    }
    lastUnauthRun = now.getTime();
  }
  const result = await sendPrayerReminders();
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
