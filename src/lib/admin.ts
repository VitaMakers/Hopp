import "server-only";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";

// Who can see the platform admin area. Set ADMIN_EMAILS (comma-separated) to
// change it; defaults to the Virtú.bio owner.
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "contato@vitamakers.com.br")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export function isAdmin(email: string | null | undefined): boolean {
  return !!email && ADMIN_EMAILS.includes(email.toLowerCase());
}

// An admin account: the address is on the list AND was confirmed. Every
// privilege tied to the admin (courtesy plan, admin menu) goes through this,
// so signing up with an admin address without confirming it grants nothing.
export function isAdminUser(user: { email?: string | null; email_confirmed_at?: string | null } | null | undefined): boolean {
  return !!user && isAdmin(user.email) && !!user.email_confirmed_at;
}

// Sends non-admins back to their own dashboard. Call before reading any
// platform-wide (service-role) data.
export async function requireAdmin() {
  const { user } = await requireUser();
  if (!user) redirect("/login");
  // An address that was typed but never confirmed proves nothing.
  if (!isAdminUser(user)) redirect("/dashboard");
  return { user };
}
