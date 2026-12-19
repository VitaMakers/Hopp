"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Landing page of the invite e-mail a client receives when an agency hands a
// page over to them. Supabase puts the session in the URL hash (#access_token)
// for invites, which only the browser can read; older or customised e-mails may
// send ?token_hash=&type= instead. Either way the person proves they own the
// e-mail, gets a session, and goes on to create their password.
//
// Tokens arriving in the hash could also come from a link someone else made
// with their own account (login CSRF). So the page first shows which e-mail
// the link signs into and only switches the session after a click.
type Pending = { accessToken: string; refreshToken: string; email: string };

export default function ConfirmInvite() {
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);

    async function run() {
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      const tokenHash = query.get("token_hash");
      const type = query.get("type");
      // Drop the tokens from the address bar either way.
      window.history.replaceState(null, "", window.location.pathname);

      if (accessToken && refreshToken) {
        // Validate the token and read whose account it is, without switching yet.
        const { data, error } = await supabase.auth.getUser(accessToken);
        if (error || !data.user?.email) return setFailed(true);
        setPending({ accessToken, refreshToken, email: data.user.email });
        return;
      }
      if (tokenHash && (type === "invite" || type === "recovery" || type === "magiclink" || type === "email")) {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
        if (!error) return window.location.replace("/redefinir-senha");
      }
      setFailed(true);
    }
    void run();
  }, []);

  async function confirm() {
    if (!pending) return;
    setBusy(true);
    const { error } = await createClient().auth.setSession({ access_token: pending.accessToken, refresh_token: pending.refreshToken });
    if (error) {
      setPending(null);
      setFailed(true);
      setBusy(false);
      return;
    }
    window.location.replace("/redefinir-senha");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-5">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center ring-1 ring-stone-200">
        {failed ? (
          <>
            <h1 className="text-xl font-bold text-stone-900">Este link não vale mais</h1>
            <p className="mt-2 text-sm text-stone-600">
              Links de acesso expiram e só podem ser usados uma vez. Peça um novo em “Esqueci minha senha” usando o mesmo e-mail.
            </p>
            <Link href="/recuperar-senha" className="btn-primary mt-5 inline-block w-full">
              Pedir um novo link
            </Link>
          </>
        ) : pending ? (
          <>
            <h1 className="text-xl font-bold text-stone-900">Confirme a sua conta</h1>
            <p className="mt-2 text-sm text-stone-600">
              Este link entra na conta <b className="break-all text-stone-900">{pending.email}</b>. Continue só se este e-mail for seu.
            </p>
            <button type="button" onClick={confirm} disabled={busy} className="btn-primary mt-5 w-full">
              {busy ? "Entrando…" : "Sim, é meu e-mail"}
            </button>
            <Link href="/login" className="mt-3 inline-block text-sm text-stone-500 underline">
              Não é meu
            </Link>
          </>
        ) : (
          <p className="text-sm text-stone-600">Confirmando seu acesso…</p>
        )}
      </div>
    </main>
  );
}
