"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PageDoc } from "@/lib/page/schema";
import { lightImages } from "@/lib/page/thumb";
import { PageView } from "./PageView";

// A small, non-interactive preview of a model's page, shown in the gallery.
// The page is rendered at phone width (390px) and scaled down to fill a fixed
// frame, so the thumbnail looks like the real page in a phone.
const PHONE = 390;

export function ModelThumb({
  doc,
  width = 176,
  height = 320,
  scroll = false,
}: {
  doc: PageDoc;
  width?: number;
  height?: number;
  // When true, the frame keeps its height but lets you scroll down the full
  // (scaled) page instead of cropping it — used in the big preview.
  scroll?: boolean;
}) {
  const hasVideo = !!doc.profile.coverVideo.trim() || (doc.profile.coverType === "video" && doc.profile.coverVideos.some(Boolean));
  // Stock photos at thumbnail size, not at the size the full page uses.
  const light = useMemo(() => lightImages(doc), [doc]);
  const scale = width / PHONE;

  // For the scrollable preview we need the scroll area to be as tall as the
  // scaled page. transform: scale keeps the original layout box, so we measure
  // the page's real height and set a spacer to scaledHeight.
  const innerRef = useRef<HTMLDivElement>(null);
  const [naturalH, setNaturalH] = useState(0);
  useEffect(() => {
    if (!scroll) return;
    const el = innerRef.current;
    if (!el) return;
    const update = () => setNaturalH(el.scrollHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scroll, light]);

  return (
    <div
      className={`relative rounded-[18px] bg-black ring-1 ring-black/10 ${
        scroll ? "overflow-y-auto overflow-x-hidden overscroll-contain" : "pointer-events-none overflow-hidden"
      }`}
      style={scroll ? { width, height, touchAction: "pan-y", WebkitOverflowScrolling: "touch" } : { width, height }}
      aria-hidden="true"
    >
      <div className={scroll ? "pointer-events-none" : undefined} style={scroll ? { height: naturalH * scale || undefined } : undefined}>
        <div ref={innerRef} style={{ width: PHONE, transformOrigin: "top left", transform: `scale(${scale})` }}>
          <PageView doc={light} still />
        </div>
      </div>
      {hasVideo ? (
        <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
          <span aria-hidden="true">▶</span> Vídeo
        </span>
      ) : null}
    </div>
  );
}
