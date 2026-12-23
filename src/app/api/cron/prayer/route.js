import { NextResponse } from "next/server";
import { cronAuthorized, sendPrayerReminders } from "@/lib/push-send";

export const dynamic = "force-dynamic";

/**
 * تنبيه الأذان: يحتاج استدعاء كل دقيقة من cron خارجي مجاني
 * (cron-job.org) لأن خطة Vercel Hobby تسمح بمرة واحدة يوميًا فقط.
 * محمي بـ CRON_SECRET (Bearer أو x-cron-secret أو ?secret=).
 */
export async function GET(req) {
  if (!cronAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const result = await sendPrayerReminders();
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
