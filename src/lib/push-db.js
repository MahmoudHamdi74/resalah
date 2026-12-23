import pg from "pg";

/**
 * تخزين اشتراكات Web Push في Postgres (Neon / Supabase / Vercel Postgres —
 * كلها لها خطط مجانية). بدون DATABASE_URL ترجع الدوال بقيم صريحة
 * (stored:false) ولا يتعطل الموقع.
 */

let pool = null;
let ensured = null;

export function dbConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function getPool() {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    pool = new pg.Pool({
      connectionString: url,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

export async function ensureTables() {
  if (!dbConfigured()) return false;
  if (!ensured) {
    ensured = (async () => {
      const db = getPool();
      await db.query(`
        CREATE TABLE IF NOT EXISTS push_subscriptions (
          id BIGSERIAL PRIMARY KEY,
          endpoint TEXT UNIQUE NOT NULL,
          p256dh TEXT NOT NULL,
          auth TEXT NOT NULL,
          city TEXT NOT NULL DEFAULT 'cairo',
          prefs JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`);
      await db.query(`
        CREATE TABLE IF NOT EXISTS push_send_log (
          endpoint TEXT NOT NULL,
          kind TEXT NOT NULL,
          dedupe_key TEXT NOT NULL,
          sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          PRIMARY KEY (endpoint, kind, dedupe_key)
        )`);
    })().catch((err) => {
      ensured = null;
      throw err;
    });
  }
  await ensured;
  return true;
}

export async function upsertSubscription({ endpoint, p256dh, auth, city, prefs }) {
  await ensureTables();
  await getPool().query(
    `INSERT INTO push_subscriptions (endpoint, p256dh, auth, city, prefs)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     ON CONFLICT (endpoint) DO UPDATE
       SET p256dh = EXCLUDED.p256dh,
           auth = EXCLUDED.auth,
           city = EXCLUDED.city,
           prefs = EXCLUDED.prefs,
           updated_at = now()`,
    [endpoint, p256dh, auth, city || "cairo", JSON.stringify(prefs || {})]
  );
}

export async function updatePrefs(endpoint, city, prefs) {
  await ensureTables();
  const res = await getPool().query(
    `UPDATE push_subscriptions
        SET city = COALESCE($2, city),
            prefs = COALESCE($3::jsonb, prefs),
            updated_at = now()
      WHERE endpoint = $1`,
    [endpoint, city || null, prefs ? JSON.stringify(prefs) : null]
  );
  return res.rowCount;
}

export async function deleteSubscription(endpoint) {
  await ensureTables();
  const db = getPool();
  await db.query(`DELETE FROM push_send_log WHERE endpoint = $1`, [endpoint]);
  const res = await db.query(`DELETE FROM push_subscriptions WHERE endpoint = $1`, [endpoint]);
  return res.rowCount;
}

export async function listSubscriptions() {
  await ensureTables();
  const res = await getPool().query(
    `SELECT endpoint, p256dh, auth, city, prefs FROM push_subscriptions`
  );
  return res.rows;
}

/**
 * يحجز إرسالًا واحدًا لكل (اشتراك، نوع، مفتاح) — يرجع true لو هذا أول
 * إرسال، وfalse لو سبق إرساله (منع التكرار عند إعادة تشغيل الـ cron).
 */
export async function claimSend(endpoint, kind, dedupeKey) {
  await ensureTables();
  const res = await getPool().query(
    `INSERT INTO push_send_log (endpoint, kind, dedupe_key)
     VALUES ($1, $2, $3)
     ON CONFLICT DO NOTHING
     RETURNING endpoint`,
    [endpoint, kind, dedupeKey]
  );
  return res.rowCount > 0;
}
