"use client";

import { Act, ArrowRight, Img, Item, Lines, Pin, Socials, Star, split, type SiteRender } from "./kit";

// "Natal" — festive restaurant link-in-bio: deep-red holiday background,
// snow-capped cards, script greetings. No people shown; the cover uses a
// dish/table photo. Every piece comes from the shared editable fields.
export const natal: SiteRender = (c) => {
  const snow = <span className="nt-snow" aria-hidden />;
  const sparkle = <span className="nt-spk" aria-hidden>✦</span>;
  return {
    hero: (
      <div className="nt-hero" style={c.hero.coverStyle}>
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
        {c.hero.lines.length ? (
          <h1 className="nt-greet">
            {sparkle}
            <span>
              <Lines lines={c.hero.lines} />
            </span>
            {sparkle}
          </h1>
        ) : null}
        {c.hero.photo ? (
          <div className="nt-photo">
            <Img src={c.hero.photo} alt={c.brand} style={c.hero.photoStyle} />
          </div>
        ) : null}
        {c.hero.sub ? <p className="nt-sub">{c.hero.sub}</p> : null}
      </div>
    ),
    // The big "reserve" card, snow-capped, with a festive photo beside it.
    feature:
      c.feature.title || c.feature.label || c.feature.button ? (
        <Act c={c} to={{ label: c.feature.title || c.feature.button, href: c.feature.href }} id="feature" className="nt-card nt-reserve">
          {snow}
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
            <span className="nt-reserve-img">
              <Img src={c.feature.image} alt="" />
            </span>
          ) : null}
        </Act>
      ) : null,
    // The stack of snow-capped action cards (delivery, WhatsApp, menu, map…).
    links: c.links.items.length ? (
      <div className="nt-links">
        {c.links.items.map((block) => {
          const accent = block.accent || "";
          return (
            <Item
              key={block.id}
              c={c}
              block={block}
              className="nt-card nt-link"
              style={accent ? ({ "--nt-card": accent } as React.CSSProperties) : undefined}
            >
              {snow}
              {block.icon ? (
                <span className="nt-link-ic">
                  <Img src={block.icon} alt="" />
                </span>
              ) : block.imageUrl ? (
                <span className="nt-link-ic">
                  <Img src={block.imageUrl} alt="" />
                </span>
              ) : (
                <span className="nt-link-ic nt-link-star">✦</span>
              )}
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
    // Opening hours / locations, as a snow-capped card.
    hours:
      c.hours.days.length || c.hours.title ? (
        <div className="nt-card nt-hours">
          {snow}
          {c.hours.title ? <h2 className="nt-h">{c.hours.title}</h2> : null}
          {c.hours.note ? <p className="nt-note">{c.hours.note}</p> : null}
          {c.hours.days.length ? (
            <div className="nt-hours-list">
              {c.hours.days.map((day, i) => (
                <div key={i} className={`nt-hrow ${day.highlight ? "on" : ""} ${day.closed ? "off" : ""}`}>
                  <Pin />
                  <b>{day.label}</b>
                  {day.time ? <span>{day.time}</span> : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null,
    // Menu dishes (product blocks), snow-capped grid.
    catalog:
      c.catalog.items.length || c.catalog.title ? (
        <div className="nt-menu">
          {c.catalog.label ? <p className="nt-eye">{c.catalog.label}</p> : null}
          {c.catalog.title ? (
            <h2 className="nt-h2">
              <Lines lines={split(c.catalog.title)} accent="nt-script" />
            </h2>
          ) : null}
          {c.catalog.items.length ? (
            <div className="nt-dishes">
              {c.catalog.items.map((block) => (
                <Item key={block.id} c={c} block={block} className="nt-dish">
                  {block.imageUrl ? (
                    <span className="nt-dish-img">
                      <Img src={block.imageUrl} alt={block.title} />
                    </span>
                  ) : null}
                  <span className="nt-dish-body">
                    {block.label ? <em>{block.label}</em> : null}
                    <b>{block.title}</b>
                    {block.description ? <small>{block.description}</small> : null}
                    {block.price ? <strong>{block.price}</strong> : null}
                  </span>
                </Item>
              ))}
            </div>
          ) : null}
        </div>
      ) : null,
    // Our-story / about, with a photo.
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
          {c.about.quote ? (
            <blockquote>
              “{c.about.quote}”{c.about.author ? <cite>— {c.about.author}</cite> : null}
            </blockquote>
          ) : null}
        </div>
      ) : null,
    // Numbers, festive.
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
    // Categories row.
    nav: c.chips.length ? (
      <div className="nt-navrow">
        {c.chips.map((chip, i) => (
          <Act key={i} c={c} to={chip} id={`chip-${i}`} className={`nt-navchip ${i === 0 ? "on" : ""}`} />
        ))}
      </div>
    ) : null,
    // Closing greeting, snow-capped.
    promo:
      c.final.title || c.final.button ? (
        <div className="nt-card nt-final">
          {snow}
          {c.final.title ? (
            <h2 className="nt-greet sm">
              {sparkle}
              <span>
                <Lines lines={split(c.final.title)} />
              </span>
              {sparkle}
            </h2>
          ) : null}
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
