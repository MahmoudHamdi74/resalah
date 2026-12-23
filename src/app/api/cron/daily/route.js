import { NextResponse } from "next/server";
import { cronAuthorized, sendDaily } from "@/lib/push-send";

export const dynamic = "force-dynamic";

/**
 * إشعار سنة/حديث اليوم. يُستدعى من Vercel Cron مرة يوميًا (انظر
 * vercel.json) أو من cron خارجي كل دقيقة مع ?checkTime=1 لاحترام
 * وقت التذكير الذي اختاره كل مستخدم. محمي بـ CRON_SECRET.
 */
export async function GET(req) {
  if (!cronAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const checkTime = req.nextUrl.searchParams.get("checkTime") === "1";
  const result = await sendDaily({ checkTime });
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
