// Reads a Bayut / Dubizzle / Property Finder listing. The reading rules are the old CRM's api/unit-finder.js, unchanged.
import { createClient } from "@supabase/supabase-js";
import handler from "@/lib/unit-finder/listing";

export const runtime = "nodejs";
export const maxDuration = 30;

const ALLOWED_HOST = /(^|\.)(bayut\.com|dubizzle\.com|propertyfinder\.ae)$/i;

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vnydxkmhrcesdffpfjpc.supabase.co";
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY || "sb_publishable_VP8ZvA5up64JFGkn5_7qbg_NYVJvt-I";

// Only signed-in CRM users may use this: without the check anyone on the internet could make this server
// fetch portal pages for them (security audit 30 Nov 2026).
async function signedIn(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return false;
  const db = createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.auth.getUser(token);
  return !error && !!data?.user;
}

export async function POST(req: Request) {
  if (!(await signedIn(req))) return Response.json({ error: "Please sign in again." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { url?: unknown; text?: unknown };
  const url = String(body.url || "").trim();
  // The old check only looked for the site's name anywhere in the link; this server must only ever open the three portals.
  if (url && !body.text) {
    let host = "";
    try { host = new URL(url).hostname; } catch {}
    if (!ALLOWED_HOST.test(host)) return Response.json({ error: "Paste a Bayut, Dubizzle or Property Finder listing link." }, { status: 400 });
  }
  let status = 200;
  let out: unknown = null;
  const res = { status(c: number) { status = c; return res; }, json(o: unknown) { out = o; return res; } };
  await handler({ method: "POST", body }, res);
  return Response.json(out, { status });
}
