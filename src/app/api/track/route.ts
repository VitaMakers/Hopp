import { NextResponse } from "next/server";
import { z } from "zod";
import { ownerIdForHandle } from "@/lib/public-data";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  handle: z.string().min(1).max(60),
  kind: z.enum(["page_view", "block_click", "social_click", "session"]),
  blockId: z.string().max(64).optional(),
  target: z.string().max(500).optional(),
  referrer: z.string().max(500).optional(),
  visitId: z.uuid().optional(),
  // Anonymous code kept in the visitor's browser (returning visitors).
  visitorId: z.uuid().optional(),
  // Phone model, when the browser tells it.
  model: z.string().max(60).optional(),
  duration: z.number().int().min(0).max(86_400).optional(),
  utmSource: z.string().max(120).optional(),
  utmMedium: z.string().max(120).optional(),
  utmCampaign: z.string().max(120).optional(),
});

// Device, OS and browser from the User-Agent. Order matters: Edge/Opera UAs
// also contain "chrome"/"safari", and Chrome contains "safari".
function parseUA(ua: string): { device: string; os: string; browser: string } {
  const u = ua.toLowerCase();
  const tablet = /ipad|tablet|playbook|silk|kindle|(android(?!.*mobile))/.test(u);
  const mobile = !tablet && /mobi|iphone|ipod|android|blackberry|opera mini|iemobile|windows phone/.test(u);
  const device = tablet ? "Tablet" : mobile ? "Celular" : "Computador";
  let os = "Outro";
  if (/iphone|ipad|ipod/.test(u)) os = "iOS";
  else if (/android/.test(u)) os = "Android";
  else if (/windows/.test(u)) os = "Windows";
  else if (/mac os x|macintosh/.test(u)) os = "macOS";
  else if (/linux/.test(u)) os = "Linux";
  let browser = "Outro";
  // Pages opened inside an app (the usual way from a link in bio) come first:
  // their user agents also mention Safari or Chrome.
  if (/instagram/.test(u)) browser = "Instagram";
  else if (/fban|fbav|fb_iab/.test(u)) browser = "Facebook";
  else if (/tiktok|musical_ly|bytedance/.test(u)) browser = "TikTok";
  else if (/edg\//.test(u)) browser = "Edge";
  else if (/opr\/|opera/.test(u)) browser = "Opera";
  else if (/chrome|crios/.test(u)) browser = "Chrome";
  else if (/firefox|fxios/.test(u)) browser = "Firefox";
  else if (/safari/.test(u)) browser = "Safari";
  return { device, os, browser };
}

// Crawlers and scripts are not visitors. Kept narrow on purpose: a real
// phone must never be mistaken for one (e.g. "CUBOT" is a phone brand).
const BOT_UA = /bot[\/;)]|crawler|spider|slurp|headlesschrome|lighthouse|pingdom|facebookexternalhit|^curl|^wget|python-requests|axios\/|node-fetch|go-http-client/i;

// A browser on the page itself posts from the same host. Another site
// posting here on a visitor's behalf arrives with a different Origin.
function crossSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").toLowerCase();
  try {
    return new URL(origin).host.toLowerCase() !== host;
  } catch {
    return true;
  }
}

export async function POST(request: Request) {
  const agent = request.headers.get("user-agent") ?? "";
  // Answer "ok" without recording, so nothing retries.
  if (!agent || BOT_UA.test(agent) || crossSite(request)) return NextResponse.json({ ok: true });
  if (!rateLimit(`track:${clientIp(request)}`, 120, 60_000)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const { handle, kind, blockId, target, referrer, visitId, visitorId, model, duration, utmSource, utmMedium, utmCampaign } = parsed.data;
  const ownerId = await ownerIdForHandle(handle);
  if (!ownerId) return NextResponse.json({ ok: false }, { status: 404 });

  // Only a "session" event references duration_ms, so normal clicks/views keep
  // working even before the migration that adds that column has been run.
  const row: Record<string, unknown> = {
    owner_id: ownerId,
    kind,
    block_id: blockId ?? null,
    target: target ?? null,
    referrer: referrer || null,
    visit_id: visitId ?? null,
  };
  if (kind === "session" && duration != null) row.duration_ms = duration * 1000;

  // Visitor location, from the edge/CDN geo headers (Vercel). Only on a page
  // view, so we count one location per visit.
  // Extra columns only on a page view: location, device and campaign.
  const extra: Record<string, unknown> = {};
  if (kind === "page_view") {
    const country = request.headers.get("x-vercel-ip-country");
    const cityRaw = request.headers.get("x-vercel-ip-city");
    if (country) extra.country = country.slice(0, 2).toUpperCase();
    if (cityRaw) {
      try {
        extra.city = decodeURIComponent(cityRaw).slice(0, 120);
      } catch {
        extra.city = cityRaw.slice(0, 120);
      }
    }
    const ua = parseUA(request.headers.get("user-agent") ?? "");
    extra.device = ua.device;
    extra.os = ua.os;
    extra.browser = ua.browser;
    if (utmSource) extra.utm_source = utmSource.slice(0, 120);
    if (utmMedium) extra.utm_medium = utmMedium.slice(0, 120);
    if (utmCampaign) extra.utm_campaign = utmCampaign.slice(0, 120);
  }

  // Approximate position (the city's centre, as the CDN reports it), rounded
  // to about 1 km, for the dots on the statistics map.
  const position: Record<string, unknown> = {};
  // The newest columns travel with the position, so a database that doesn't
  // have them yet still records the visit.
  if (visitorId) position.visitor_id = visitorId;
  if (kind === "page_view" && model) position.model = model.replace(/[^\p{L}\p{N} .,()+\-/]/gu, "").trim().slice(0, 60) || null;
  if (kind === "page_view") {
    const lat = Number(request.headers.get("x-vercel-ip-latitude"));
    const lon = Number(request.headers.get("x-vercel-ip-longitude"));
    if (Number.isFinite(lat) && Number.isFinite(lon) && (lat !== 0 || lon !== 0) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      // LGPD (data minimisation): one decimal place is ~11 km — enough to put
      // the visit on the city map, never enough to point at a street.
      position.lat = Math.round(lat * 10) / 10;
      position.lon = Math.round(lon * 10) / 10;
    }
  }

  const admin = createAdminClient();
  let { error } = await admin.from("events").insert({ ...row, ...extra, ...position });
  // Newer columns may not exist yet (a migration not run): retry with fewer,
  // so tracking never breaks. First without the position, then without the
  // location/device/campaign columns.
  if (error && Object.keys(position).length) {
    ({ error } = await admin.from("events").insert({ ...row, ...extra }));
  }
  if (error && Object.keys(extra).length) {
    ({ error } = await admin.from("events").insert(row));
  }
  if (error) console.error("track insert failed", error.message);
  return NextResponse.json({ ok: !error });
}
