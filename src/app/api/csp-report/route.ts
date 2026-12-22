import { NextResponse, type NextRequest } from "next/server";

// Receives the browser's Content-Security-Policy violation reports (the policy
// runs in "report only" mode, see next.config.ts) and writes a short line to
// the server logs. Only the page path and the blocked origin are kept: no
// query strings, so no personal data ends up in the logs.

const MAX_BYTES = 8_000;

function originOrKeyword(value: unknown): string {
  if (typeof value !== "string" || !value) return "?";
  try {
    return new URL(value).origin;
  } catch {
    return value.slice(0, 40); // "inline", "eval", "self"…
  }
}

function pathOf(value: unknown): string {
  if (typeof value !== "string") return "?";
  try {
    return new URL(value).pathname.slice(0, 120);
  } catch {
    return "?";
  }
}

export async function POST(request: NextRequest) {
  const text = (await request.text()).slice(0, MAX_BYTES);
  let reports: Record<string, unknown>[] = [];
  try {
    const data = JSON.parse(text);
    // Old format: { "csp-report": {...} }. Reporting API: [{ body: {...} }].
    if (Array.isArray(data)) reports = data.map((r) => (r?.body ?? {}) as Record<string, unknown>);
    else if (data?.["csp-report"]) reports = [data["csp-report"]];
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  for (const r of reports.slice(0, 5)) {
    const directive = r["effective-directive"] ?? r["violated-directive"] ?? r.effectiveDirective;
    const blocked = r["blocked-uri"] ?? r.blockedURL;
    const page = r["document-uri"] ?? r.documentURL;
    console.warn(`[csp] ${String(directive ?? "?").slice(0, 40)} blocked=${originOrKeyword(blocked)} page=${pathOf(page)}`);
  }
  return new NextResponse(null, { status: 204 });
}
