"use client";

import type { CSSProperties } from "react";
import { SOCIAL_LABELS } from "@/lib/page/constants";
import { track } from "../track";
import { Img, Item, type SiteRender } from "./kit";

// Clickable areas over the artwork, as percentages of the image (top, height,
// left, width). One per link block, in order: reserve, delivery, WhatsApp,
// menu, location. An artwork with the same layout reuses them as they are.
const ZONES: [number, number, number, number][] = [
  [33.1, 14.6, 3.3, 93.4],
  [48.8, 8.9, 3.3, 93.4],
  [58.8, 9.2, 3.3, 93.4],
  [69.3, 12.8, 2.8, 94.4],
  [83.6, 10.9, 3.3, 93.4],
];
const SOCIAL_ZONE: [number, number, number, number] = [95.2, 3.6, 35.5, 8];
const box = ([top, height, left, width]: [number, number, number, number]): CSSProperties => ({ top: `${top}%`, height: `${height}%`, left: `${left}%`, width: `${width}%` });

// "Natal — arte pronta": the page is the owner's finished artwork, shown whole,
// with invisible links over each button. Texts and photos belong to the image;
// the links are the page's link blocks.
export const natalarte: SiteRender = (c) => {
  const social = c.socials[0];
  return {
    hero: c.hero.photo ? (
      <div className="nx-art">
        <Img src={c.hero.photo} alt={c.brand} />
        {c.links.items.slice(0, ZONES.length).map((block, i) => (
          <Item key={block.id} c={c} block={block} className="nx-hot" style={box(ZONES[i])}>
            <span>{block.title}</span>
          </Item>
        ))}
        {social ? (
          <a className="nx-hot" style={box(SOCIAL_ZONE)} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[social.platform]} onClick={() => track(c.handle, { kind: "social_click", target: social.platform })} />
        ) : null}
      </div>
    ) : null,
  };
};
