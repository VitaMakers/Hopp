"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { PageView } from "@/components/page-view/PageView";
import { lightImages } from "@/lib/page/thumb";
import { TEMPLATES } from "@/lib/page/templates";

// A bare, full-page render of one model, meant to be shown inside the gallery's
// preview iframe. An iframe hard-clips its content, which is the only reliable
// way to scroll a scaled premium page inside a rounded phone frame without the
// page bleeding past the frame (a Chromium compositing quirk with scaled pages
// that have their own overflow/mask layers).
const PHONE = 390;

function Preview() {
  const params = useSearchParams();
  const id = params.get("id") || "";
  // The iframe is sized to the final display width and the page is scaled to
  // fit with `zoom` (a layout-level scale), so the iframe needs no CSS
  // transform — a transformed iframe would escape the parent's rounded clip.
  const w = Number(params.get("w")) || PHONE;
  const zoom = w / PHONE;
  const t = useMemo(() => TEMPLATES.find((x) => x.id === id), [id]);
  const doc = useMemo(() => (t ? lightImages(t.build(t.name)) : null), [t]);
  if (!doc) return null;
  return (
    <>
      {/* Links are inert in the preview, but the page still scrolls. Hide the
          scrollbar so the preview reads as a clean phone screen. */}
      <style>{`
        a { pointer-events: none !important; }
        html { scrollbar-width: none; }
        html::-webkit-scrollbar { display: none; }
        body { margin: 0; }
      `}</style>
      <div style={{ width: PHONE, zoom }}>
        <PageView doc={doc} still />
      </div>
    </>
  );
}

export default function ModelPreviewPage() {
  return (
    <Suspense fallback={null}>
      <Preview />
    </Suspense>
  );
}
