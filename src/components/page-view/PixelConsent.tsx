"use client";

import { useEffect, useState, type ReactNode } from "react";

// LGPD: third-party measurement pixels (Meta, TikTok, Google, Clarity) set
// cookies and send the visit to those companies, so they only load after the
// visitor agrees. The choice is kept per page (each page has its own owner,
// who is the controller of that data) and can be changed at any time with the
// "Preferências de cookies" link at the end of the page.
type Choice = "yes" | "no" | null;

const key = (handle: string) => `vb_consent:${handle}`;

function read(handle: string): Choice {
  try {
    const value = window.localStorage.getItem(key(handle));
    return value === "yes" || value === "no" ? value : null;
  } catch {
    return null;
  }
}

function save(handle: string, value: "yes" | "no") {
  try {
    window.localStorage.setItem(key(handle), value);
  } catch {
    // Storage blocked: the choice holds for this visit only.
  }
}

export function PixelConsent({ handle, services, children }: { handle: string; services: string[]; children: ReactNode }) {
  const [choice, setChoice] = useState<Choice>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Global Privacy Control is a standing "no" from the browser.
    const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    setChoice(gpc ? "no" : read(handle));
    setReady(true);
  }, [handle]);

  if (!services.length) return null;

  const decide = (value: "yes" | "no") => {
    save(handle, value);
    // Revoking after the pixels loaded: reload so their scripts are gone.
    if (choice === "yes" && value === "no") {
      window.location.reload();
      return;
    }
    setChoice(value);
  };

  return (
    <>
      {choice === "yes" ? children : null}
      {ready && choice === null ? (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Aviso de cookies"
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-md rounded-2xl bg-stone-900 p-4 text-sm text-white shadow-2xl"
        >
          <p className="leading-snug">
            Esta página usa cookies de medição de terceiros ({services.join(", ")}) para estatísticas e anúncios. Você aceita?{" "}
            <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="underline">
              Saiba mais
            </a>
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => decide("no")} className="flex-1 rounded-lg border border-white/30 px-3 py-2 font-semibold">
              Recusar
            </button>
            <button type="button" onClick={() => decide("yes")} className="flex-1 rounded-lg bg-white px-3 py-2 font-semibold text-stone-900">
              Aceitar
            </button>
          </div>
        </div>
      ) : null}
      {ready && choice !== null ? (
        <div className="pb-4 pt-2 text-center">
          <button
            type="button"
            onClick={() => {
              try {
                window.localStorage.removeItem(key(handle));
              } catch {}
              if (choice === "yes") window.location.reload();
              else setChoice(null);
            }}
            className="text-[11px] underline opacity-60"
          >
            Preferências de cookies
          </button>
        </div>
      ) : null}
    </>
  );
}
