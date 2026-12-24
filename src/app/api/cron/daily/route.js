import { NextResponse } from "next/server";
import { cronAuthorized, sendSlot } from "@/lib/push-send";

export const dynamic = "force-dynamic";

/**
 * إشعارات الخانات اليومية الثلاث: ?slot=morning|noon|evening
 * (بدون slot = الصباح، توافقًا مع الاستدعاء القديم). يُستدعى من
 * Vercel Cron مرة يوميًا لكل خانة (انظر vercel.json) أو من cron
 * خارجي كل دقيقة مع ?checkTime=1. محمي بـ CRON_SECRET.
 */
export async function GET(req) {
  if (!cronAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const slot = req.nextUrl.searchParams.get("slot") || "morning";
  if (!["morning", "noon", "evening"].includes(slot)) {
    return NextResponse.json({ ok: false, error: "unknown-slot" }, { status: 400 });
  }
  const checkTime = req.nextUrl.searchParams.get("checkTime") === "1";
  const result = await sendSlot(slot, { checkTime });
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
