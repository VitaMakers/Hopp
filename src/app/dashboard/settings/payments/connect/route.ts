import { NextResponse, type NextRequest } from "next/server";
import { siteOrigin } from "@/lib/request";
import { getPaymentProvider } from "@/lib/payments";
import { createAdminClient } from "@/lib/supabase/server";
import { getOwner } from "../../../context";

// Starts (or resumes) payment-account onboarding for the selected client and
// sends the creator to the provider's hosted form. Coming back lands on the
// settings page.
export async function GET(request: NextRequest) {
  const { user, profile } = await getOwner();
  const base = await siteOrigin();
  // It must stay a GET (Stripe sends people back here), so a link on another
  // site could trigger it. Creating a new account therefore requires the
  // click to come from our own pages; from elsewhere it only resumes one.
  const site = request.headers.get("sec-fetch-site");
  if (!profile.stripe_account_id && site && site !== "same-origin" && site !== "none") {
    return NextResponse.redirect(`${base}/dashboard/settings`);
  }

  try {
    const provider = getPaymentProvider();
    let accountId = profile.stripe_account_id;
    if (!accountId) {
      ({ accountId } = await provider.createConnectedAccount({ email: user.email ?? "", ownerId: profile.id }));
      // The account id is protected from client writes; store it as the server.
      const { error } = await createAdminClient()
        .from("profiles")
        .update({ stripe_account_id: accountId })
        .eq("id", profile.id);
      if (error) throw error;
    }
    const url = await provider.createOnboardingLink({
      accountId,
      returnUrl: `${base}/dashboard/settings?payments=returned`,
      refreshUrl: `${base}/dashboard/settings/payments/connect`,
    });
    return NextResponse.redirect(url);
  } catch (error) {
    console.error("payments connect failed", error);
    return NextResponse.redirect(`${base}/dashboard/settings?payments=error`);
  }
}
