"use client";

import type { CSSProperties } from "react";
import { Act, ArrowRight, Img, Item, Lines, Pin, Socials, split, type SiteRender } from "./kit";
import { textOn } from "../PremiumView";

// "Natal" — festive restaurant link-in-bio in the style of a snow-capped
// Christmas card: deep-red patterned background, a food photo banner with the
// award tag, script greetings, snow-capped action cards and a cream menu card.
// No people are shown; where a photo of a person would go, a round dish sits.
export const natal: SiteRender = (c) => {
  const snow = <span className="nt-snow" aria-hidden />;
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
          {snow}
          <span className="nt-reserve-pat" aria-hidden />
          <span className="nt-reserve-body">
            {c.feature.label ? <small>{c.feature.label}</small> : null}
            {c.feature.title ? <b>{c.feature.title}</b> : null}
            {c.feature.button ? (
              <span className="nt-btn">
                {c.feature.button} <ArrowRight />
              </span>
            ) : null}
          </span>
          {c.feature.image ? (
            <span className="nt-roda">
              <Img src={c.feature.image} alt="" />
            </span>
          ) : null}
        </Act>
      ) : null,
    // Action cards (delivery, WhatsApp…): snow-capped banners tinted by each
    // link's own colour, with an icon and an optional tilted photo.
    links: c.links.items.length ? (
      <div className="nt-links">
        {c.links.items.map((block) => {
          const accent = block.accent || "";
          const light = accent ? textOn(accent) === "#111827" : false;
          return (
            <Item
              key={block.id}
              c={c}
              block={block}
              className={`nt-card nt-link ${light ? "nt-on-light" : ""}`}
              style={accent ? ({ "--nt-card": accent } as CSSProperties) : undefined}
            >
              {snow}
              <span className="nt-link-ic">{block.icon || block.imageUrl ? <Img src={block.icon || block.imageUrl} alt="" /> : <span className="nt-link-star">✦</span>}</span>
              <span className="nt-link-txt">
                {block.label ? <em>{block.label}</em> : null}
                <b>
                  {block.title} <ArrowRight />
                </b>
                {block.subtitle ? <small>{block.subtitle}</small> : null}
              </span>
            </Item>
          );
        })}
      </div>
    ) : null,
    // The cream menu card with dotted-leader rows (one per unit / section).
    catalog:
      c.catalog.items.length || c.catalog.title ? (
        <div className="nt-card nt-menu nt-on-light">
          {snow}
          <span className="nt-menu-bar" aria-hidden />
          <span className="nt-stamp" aria-hidden>
            <span>✦ FELIZ ✦<br />NATAL</span>
          </span>
          {c.catalog.title ? (
            <h2 className="nt-menu-title">
              <Lines lines={split(c.catalog.title)} />
            </h2>
          ) : null}
          {c.catalog.label ? <p className="nt-menu-sub">{c.catalog.label}</p> : null}
          {c.catalog.items.length ? (
            <div className="nt-menu-rows">
              {c.catalog.items.map((block) => (
                <Item key={block.id} c={c} block={block} className="nt-menu-row">
                  <b>{block.title}</b>
                  {block.description ? <em>{block.description}</em> : null}
                  <span className="nt-dots" aria-hidden />
                  <ArrowRight />
                </Item>
              ))}
            </div>
          ) : null}
        </div>
      ) : null,
    // "Como chegar" — snow-capped dark card with a pin eyebrow and unit rows.
    hours:
      c.hours.days.length || c.hours.title ? (
        <div className="nt-card nt-reach">
          {snow}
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
          {snow}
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
