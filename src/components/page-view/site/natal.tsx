"use client";

import type { CSSProperties } from "react";
import { Act, ArrowRight, Img, Item, Lines, Pin, Socials, split, type SiteRender } from "./kit";
import { textOn } from "../PremiumView";
import { SocialIcon } from "../SocialIcon";

// Decorations drawn in SVG so they recolour and never need an upload.
const SnowCorner = () => (
  <svg className="nt-snowc" viewBox="0 0 170 34" aria-hidden>
    <path d="M2 30C0 18 8 8 22 8c6-7 20-9 30-4 12-5 26-3 34 3 12-3 24 0 30 5 12-2 22 1 28 6 8 0 14 3 16 6-10-1-16 2-24 0-8 3-18 1-24-2-10 4-22 2-30-1-10 4-24 3-32-1-10 5-24 4-30 0-6 4-12 8-18 10z" fill="#fff" />
  </svg>
);
const Sprig = () => (
  <svg className="nt-sprig" viewBox="0 0 90 50" aria-hidden>
    <g stroke="#2f6b45" strokeWidth="2.2" strokeLinecap="round" fill="none">
      <path d="M4 44C30 40 58 28 86 8" />
      <path d="M18 42l-6-12M26 40l-3-14M36 36l-2-15M46 32l0-15M56 27l2-14M66 21l4-12M22 41l10 6M34 37l11 7M46 32l12 6M58 26l12 4M68 20l12 1" />
    </g>
    <circle cx="14" cy="40" r="4.5" fill="#c22a2f" /><circle cx="24" cy="46" r="3.8" fill="#d8383c" /><circle cx="8" cy="47" r="3.2" fill="#b32328" />
  </svg>
);
const Bow = () => (
  <svg className="nt-bow" viewBox="0 0 80 120" aria-hidden>
    <path d="M38 34C20 14 4 10 3 26c-1 14 16 16 35 12z" fill="#b3202a" /><path d="M42 34C60 14 76 10 77 26c1 14-16 16-35 12z" fill="#c62a33" />
    <path d="M38 34C24 20 10 16 8 26c0 8 14 10 30 10z" fill="#1f5a3a" opacity=".85" /><path d="M42 34C56 20 70 16 72 26c0 8-14 10-30 10z" fill="#23653f" opacity=".85" />
    <path d="M36 40L14 108l12-6 6 12 10-70z" fill="#b3202a" /><path d="M44 40l22 62-11-4-5 12-12-68z" fill="#1f5a3a" />
    <rect x="33" y="28" width="14" height="16" rx="5" fill="#d8343c" />
    <circle cx="52" cy="62" r="4" fill="#c22a2f" /><circle cx="59" cy="68" r="3.2" fill="#d8383c" />
  </svg>
);

// "Natal" — festive restaurant link-in-bio in the style of a snow-capped
// Christmas card: deep-red patterned background, a food photo banner with the
// award tag, script greetings, snow-capped action cards and a cream menu card.
// No people are shown; where a photo of a person would go, a round dish sits.
export const natal: SiteRender = (c) => {
  const spk = <span className="nt-spk" aria-hidden>✦</span>;
  const greet = (lines: string[], cls = "") => (
    <h1 className={`nt-greet ${cls}`}>
      {spk}
      <span>
        <Lines lines={lines} />
      </span>
      {spk}
    </h1>
  );
  return {
    hero: (
      <div className="nt-hero">
        <div className="nt-photo" style={c.hero.coverStyle}>
          {c.hero.photo ? <Img src={c.hero.photo} alt="" style={c.hero.photoStyle} /> : null}
          <span className="nt-photo-fade" aria-hidden />
        </div>
        <div className="nt-hero-in">
          <div className="nt-bar">
            {c.hero.showName ? (
              <div className="nt-brand">
                {c.logo ? <Img src={c.logo} alt="" className="nt-logo" /> : <span className="nt-star">✦</span>}
                <b>{c.brand}</b>
              </div>
            ) : (
              <span />
            )}
            <Socials c={c} className="nt-socials" max={3} />
          </div>
          {c.hero.pill ? <p className="nt-tag">{c.hero.pill}</p> : null}
          {c.strip.length ? (
            <div className="nt-chips" data-edit="premium:nav">
              {c.strip.map((word, i) => (
                <span key={i} className="nt-chip">
                  <i />
                  {word}
                </span>
              ))}
            </div>
          ) : null}
          {c.hero.lines.length ? greet(c.hero.lines) : null}
          {c.hero.sub ? <p className="nt-sub">{c.hero.sub}</p> : null}
        </div>
      </div>
    ),
    // The reserve card: snow-capped, with a script eyebrow, serif title, an
    // outline button and a round dish where the reference shows a chef.
    feature:
      c.feature.title || c.feature.label || c.feature.button ? (
        <Act c={c} to={{ label: c.feature.title || c.feature.button, href: c.feature.href }} id="feature" className="nt-card nt-reserve">
          {c.feature.image ? (
            <span className="nt-side">
              <Img src={c.feature.image} alt="" />
            </span>
          ) : null}
          <SnowCorner />
          <span className="nt-reserve-body">
            {c.feature.label ? <small>{c.feature.label}</small> : null}
            {c.feature.title ? <b>{c.feature.title}</b> : null}
            {c.feature.button ? (
              <span className="nt-btn">
                {c.feature.button} <ArrowRight />
              </span>
            ) : null}
          </span>
        </Act>
      ) : null,
    // Action cards (delivery, WhatsApp…): snow-capped banners tinted by each
    // link's own colour, with an icon and an optional tilted photo.
    links: c.links.items.length ? (
      <div className="nt-links">
        {c.links.items.map((block, i) => {
          const accent = block.accent || "";
          const light = accent ? textOn(accent) === "#111827" : false;
          const whats = /wa\.me|whatsapp/i.test(block.url);
          const icon = block.icon ? <Img src={block.icon} alt="" /> : whats ? <SocialIcon platform="whatsapp" /> : null;
          return (
            <Item
              key={block.id}
              c={c}
              block={block}
              className={`nt-card nt-link ${icon ? "" : "nt-plain"} ${light ? "nt-on-light" : ""}`}
              style={accent ? ({ "--nt-card": accent } as CSSProperties) : undefined}
            >
              {block.imageUrl ? (
                <span className="nt-side">
                  <Img src={block.imageUrl} alt="" />
                </span>
              ) : null}
              {i === 0 ? <SnowCorner /> : null}
              {icon ? <span className="nt-link-ic">{icon}</span> : null}
              <span className="nt-link-txt">
                {block.label ? (
                  <em>
                    {icon ? null : <Pin />}
                    {block.label}
                  </em>
                ) : null}
                <b>
                  {block.title} <ArrowRight />
                </b>
                {block.subtitle ? <small>{block.subtitle}</small> : null}
              </span>
              {block.buttonText ? (
                <span className="nt-hello">
                  <Sprig />
                  <i>{block.buttonText}</i>
                </span>
              ) : null}
            </Item>
          );
        })}
      </div>
    ) : null,
    // The cream menu card with dotted-leader rows (one per unit / section).
    catalog:
      c.catalog.items.length || c.catalog.title ? (
        <div className="nt-card nt-menu nt-on-light">
          <SnowCorner />
          <Bow />
          <span className="nt-seal" aria-hidden>
            <span>{c.brand}</span>
          </span>
          <div className="nt-menu-in">
            {c.catalog.title ? (
              <h2 className="nt-menu-title">
                <Lines lines={split(c.catalog.title)} />
              </h2>
            ) : null}
            {c.catalog.label ? <p className="nt-menu-sub">{c.catalog.label}</p> : null}
            {c.catalog.items.map((block) => (
              <Item key={block.id} c={c} block={block} className="nt-menu-row">
                <b>{block.title}</b>
                {block.description ? <em>{block.description}</em> : null}
                <span className="nt-dots" aria-hidden />
                <ArrowRight />
              </Item>
            ))}
          </div>
        </div>
      ) : null,
    // "Como chegar" — snow-capped dark card with a pin eyebrow and unit rows.
    hours:
      c.hours.days.length || c.hours.title ? (
        <div className="nt-card nt-reach">
          <SnowCorner />
          {c.hours.title ? (
            <p className="nt-eye-pin">
              <Pin /> {c.hours.title}
            </p>
          ) : null}
          {c.hours.note ? <p className="nt-note">{c.hours.note}</p> : null}
          <div className="nt-reach-rows">
            {c.hours.days.map((day, i) => (
              <Act key={i} c={c} to={{ label: day.label, href: null }} id={`reach-${i}`} className={`nt-reach-row ${day.closed ? "off" : ""}`}>
                <b>{day.label}</b>
                {day.time ? <em>{day.time}</em> : null}
                <span className="nt-dots" aria-hidden />
                <ArrowRight />
              </Act>
            ))}
          </div>
        </div>
      ) : null,
    // About, with a festive photo.
    text:
      c.about.title || c.about.body || c.about.quote ? (
        <div className="nt-about">
          {c.about.image ? (
            <span className="nt-about-img">
              <Img src={c.about.image} alt="" />
            </span>
          ) : null}
          {c.about.label ? <p className="nt-eye">{c.about.label}</p> : null}
          {c.about.title ? (
            <h2 className="nt-h2">
              <Lines lines={split(c.about.title)} accent="nt-script" />
            </h2>
          ) : null}
          {c.about.body ? <p className="nt-note">{c.about.body}</p> : null}
          {c.about.quote ? greet(split(c.about.quote), "sm") : null}
        </div>
      ) : null,
    stats: c.stats.length ? (
      <div className="nt-stats">
        {c.stats.map((s, i) => (
          <div key={i}>
            <b>{s.value}</b>
            {s.label ? <span>{s.label}</span> : null}
          </div>
        ))}
      </div>
    ) : null,
    nav: c.chips.length ? (
      <div className="nt-navrow">
        {c.chips.map((chip, i) => (
          <Act key={i} c={c} to={chip} id={`chip-${i}`} className={`nt-navchip ${i === 0 ? "on" : ""}`} />
        ))}
      </div>
    ) : null,
    promo:
      c.final.title || c.final.button ? (
        <div className="nt-card nt-final">
          <SnowCorner />
          {c.final.title ? greet(split(c.final.title), "sm") : null}
          {c.final.text ? <p className="nt-note">{c.final.text}</p> : null}
          <Act c={c} to={{ label: c.final.button, href: c.final.href }} id="cta-final" className="nt-btn solid">
            {c.final.button} <ArrowRight />
          </Act>
        </div>
      ) : null,
    footer: (
      <div className="nt-footer">
        <span className="nt-star">✦</span>
        <span>{c.footerText || `${c.brand} © ${new Date().getFullYear()}`}</span>
      </div>
    ),
  };
};
