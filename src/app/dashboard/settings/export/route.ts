import { createAdminClient } from "@/lib/supabase/server";
import { getOwner } from "../../context";

// LGPD art. 18 (access and portability): everything this account holds, in
// one JSON file — the login, every page it manages (clients included) and
// what those pages collected. The list of profiles comes from the signed-in
// session (RLS), so the admin client below only ever reads those ids.
const MAX_EVENTS = 50_000;

export async function GET() {
  const { user, clients } = await getOwner();
  const ids = clients.map((c) => c.id);
  const admin = createAdminClient();

  const [profiles, pages, shortLinks, contacts, forms, formResponses, events] = await Promise.all([
    admin.from("profiles").select("*").in("id", ids),
    admin.from("pages").select("*").in("owner_id", ids),
    admin.from("short_links").select("*").in("owner_id", ids),
    admin.from("contacts").select("*").in("owner_id", ids),
    admin.from("forms").select("*").in("owner_id", ids),
    admin.from("form_responses").select("*").in("owner_id", ids),
    admin.from("events").select("*").in("owner_id", ids).order("created_at", { ascending: false }).limit(MAX_EVENTS),
  ]);

  const failed = [profiles, pages, shortLinks, contacts, forms, formResponses, events].find((r) => r.error);
  if (failed) {
    console.error("data export failed", failed.error?.message);
    return new Response("Não foi possível gerar a exportação. Tente de novo.", { status: 500 });
  }

  const body = {
    exportedAt: new Date().toISOString(),
    account: { id: user.id, email: user.email },
    profiles: profiles.data,
    pages: pages.data,
    shortLinks: shortLinks.data,
    contacts: contacts.data,
    forms: forms.data,
    formResponses: formResponses.data,
    events: events.data,
    note: (events.data?.length ?? 0) >= MAX_EVENTS ? `Métricas limitadas às ${MAX_EVENTS} mais recentes.` : undefined,
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="meus-dados-virtu-${new Date().toISOString().slice(0, 10)}.json"`,
      "cache-control": "no-store",
    },
  });
}
