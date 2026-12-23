import { NextResponse } from "next/server";
/**
 * Web Push subscription scaffold.
 * Subscriptions are accepted and validated here; persisting them and
 * sending scheduled pushes requires a deployed backend with a database
 * and VAPID keys (see .env.example). The response is honest about that:
 * `stored: false` until a database is wired in.
 */
export async function POST(req) {
    let body;
    try {
        body = await req.json();
    }
    catch {
        return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
    }
    const sub = body;
    if (!sub?.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) {
        return NextResponse.json({ ok: false, error: "invalid subscription" }, { status: 400 });
    }
    const vapidConfigured = Boolean(process.env.VAPID_PRIVATE_KEY && process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);
    return NextResponse.json({
        ok: true,
        stored: false,
        vapidConfigured,
        note: "الاشتراك وصل للخادم. حفظ الاشتراكات وإرسال الإشعارات والموقع مغلق يحتاج قاعدة بيانات ومفاتيح VAPID على الاستضافة.",
    });
}
