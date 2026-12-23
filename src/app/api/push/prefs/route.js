import { NextResponse } from "next/server";
import { dbConfigured, updatePrefs } from "@/lib/push-db";

export const dynamic = "force-dynamic";

/** تحديث مدينة/تفضيلات اشتراك موجود: { endpoint, city, prefs } */
export async function POST(req) {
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
    return NextResponse.json({ ok: true, stored: false, reason: "no-database" });
  }
  try {
    const updated = await updatePrefs(body.endpoint, body.city, body.prefs);
    if (!updated) {
      return NextResponse.json(
        { ok: false, stored: false, reason: "not-subscribed" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, stored: true });
  } catch {
    return NextResponse.json({ ok: false, stored: false, reason: "db-error" }, { status: 500 });
  }
}
