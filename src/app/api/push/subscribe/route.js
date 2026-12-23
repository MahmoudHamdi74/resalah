import { NextResponse } from "next/server";
import { dbConfigured, deleteSubscription, upsertSubscription } from "@/lib/push-db";
import { vapidConfigured } from "@/lib/push-send";

export const dynamic = "force-dynamic";

/**
 * اشتراك Web Push: يقبل { subscription, city, prefs } أو الاشتراك وحده
 * (توافقًا مع الهيكل السابق). بدون DATABASE_URL يرد بصراحة stored:false.
 */
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }
  const sub = body?.subscription || body;
  if (!sub?.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) {
    return NextResponse.json({ ok: false, error: "invalid subscription" }, { status: 400 });
  }
  if (!dbConfigured()) {
    return NextResponse.json({
      ok: true,
      stored: false,
      reason: "no-database",
      vapidConfigured: vapidConfigured(),
      note: "الاشتراك وصل للخادم، لكن حفظه يحتاج قاعدة بيانات (DATABASE_URL) على الاستضافة حتى تصلك الإشعارات والموقع مغلق.",
    });
  }
  try {
    await upsertSubscription({
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
      city: body?.city,
      prefs: body?.prefs,
    });
    return NextResponse.json({ ok: true, stored: true, vapidConfigured: vapidConfigured() });
  } catch {
    return NextResponse.json({ ok: false, stored: false, reason: "db-error" }, { status: 500 });
  }
}

/** إلغاء الاشتراك: { endpoint } */
export async function DELETE(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }
  if (!body?.endpoint) {
    return NextResponse.json({ ok: false, error: "endpoint required" }, { status: 400 });
  }
  if (!dbConfigured()) {
    return NextResponse.json({ ok: true, stored: false, reason: "no-database", deleted: 0 });
  }
  try {
    const deleted = await deleteSubscription(body.endpoint);
    return NextResponse.json({ ok: true, stored: true, deleted });
  } catch {
    return NextResponse.json({ ok: false, reason: "db-error" }, { status: 500 });
  }
}
