"use client";

import { useMemo } from "react";
import type { PageDoc } from "@/lib/page/schema";
import { lightImages } from "@/lib/page/thumb";
import { PageView } from "./PageView";

// A small, non-interactive preview of a model's page, shown in the gallery.
// The page is rendered at phone width (390px) and scaled down to fill a fixed
// frame, so the thumbnail looks like the real page in a phone.
const PHONE = 390;
const BEZEL = 8;

export function ModelThumb({
  doc,
  width = 176,
  height = 320,
  scroll = false,
  previewId,
}: {
  doc: PageDoc;
  width?: number;
  height?: number;
  // When true, the frame is a scrollable phone: it keeps its height but lets
  // you scroll down the full page instead of cropping it (used in the big
  // preview). Needs `previewId` (the template id) to load the scroll iframe.
  scroll?: boolean;
  previewId?: string;
}) {
  const hasVideo = !!doc.profile.coverVideo.trim() || (doc.profile.coverType === "video" && doc.profile.coverVideos.some(Boolean));
  // Stock photos at thumbnail size, not at the size the full page uses.
  const light = useMemo(() => lightImages(doc), [doc]);
  const scale = width / PHONE;

  if (scroll && previewId) {
    // Scrollable phone. The page is rendered full-size inside an iframe and the
    // iframe is scaled down: an iframe hard-clips its own content, so the page
    // can scroll freely without bleeding past the rounded frame — a Chromium
    // quirk makes a scaled page with its own overflow/mask layers escape a
    // normal overflow:hidden/clip-path clip, but never an iframe's.
    return (
      <div
        className="relative overflow-hidden rounded-[34px] border-8 border-stone-900 bg-black"
        style={{ width: width + BEZEL * 2, height: height + BEZEL * 2, boxSizing: "border-box" }}
      >
        <iframe
          src={`/model-preview?id=${encodeURIComponent(previewId)}&w=${Math.round(width)}`}
          title="Prévia do modelo"
          scrolling="yes"
          className="block border-0 bg-white"
          style={{ width, height }}
        />
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none relative overflow-hidden rounded-[18px] bg-black ring-1 ring-black/10"
      style={{ width, height }}
      aria-hidden="true"
    >
      <div style={{ width: PHONE, transformOrigin: "top left", transform: `scale(${scale})` }}>
        <PageView doc={light} still />
      </div>
      {hasVideo ? (
        <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
          <span aria-hidden="true">▶</span> Vídeo
        </span>
      ) : null}
    </div>
  );
}
