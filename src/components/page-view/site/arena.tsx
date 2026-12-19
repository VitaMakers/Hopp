"use client";

import { Act, ArrowRight, Img, Item, Lines, Play, Socials, split, type SiteRender } from "./kit";

const line = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, width: "1em", height: "1em", "aria-hidden": true };

// The brand mark used when the owner has no logo: two slanted bars.
const Mark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden>
    <path d="M8.500 4H21l-2 4.500H6.500zM5.500 11h9.500l-2 4.500H8L6 20H1.500z" />
  </svg>
);
// One icon per step (calendar, dumbbell, rocket).
const STEP_ICONS = [
  <path key="a" d="M5 6h14v14H5zM5 10.500h14M9 4v4M15 4v4" />,
  <path key="b" d="M3 12h18M6 8v8M18 8v8M3.500 10v4M20.500 10v4" />,
  <path key="c" d="M5 19c0-4 3-9 9-12 2 0 5 0 5 0s0 3 0 5c-3 6-8 9-12 9zM9 15l-4 4M14.500 9.500h.010" />,
];

const PERK_ICONS = [
  <path key="a" d="M3 12h18M6 8v8M18 8v8M3.500 10v4M20.500 10v4" />,
  <path key="b" d="M12 20c-4 0-7-2.500-8-6 2.500 0 4.500 1 5.500 2.500C9 13 10 9 12 6c2 3 3 7 2.500 10.500C15.500 15 17.500 14 20 14c-1 3.500-4 6-8 6z" />,
  <path key="c" d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.500 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M16 11a2.500 2.500 0 1 0 0-5M17 14c2.200.400 3.500 2.200 3.500 5" />,
];

// "Arena" — fitness club, dark crimson cover over a light page. Reference: a
// gym landing (giant brand word on the cover photo with the numbers at the
// right, centred manifesto, class cards with price, facilities, steps).
export const arena: SiteRender = (c) => {
  const items = c.catalog.items;
  const word = c.hero.lines.length ? c.hero.lines.join(" ") : c.brand;
  const giant = { fontSize: `clamp(34px, ${(118 / Math.max(word.length, 4)).toFixed(1)}cqi, 96px)` };
  return {
    hero: (
      <div className="ar-hero" style={c.hero.coverStyle}>
        {c.hero.photo ? (
          <div className="ar-photo">
            <Img src={c.hero.photo} alt={c.brand} style={c.hero.photoStyle} />
          </div>
        ) : null}
        <div className="ar-bar">
          {c.hero.showName ? (
            <div className="ar-brand">
              {c.logo ? <Img src={c.logo} alt="" className="ar-logo" /> : <Mark />}
              <span>
                <b>{c.brand}</b>
                {c.brandSub ? <small>{c.brandSub}</small> : null}
              </span>
            </div>
          ) : (
            <span />
          )}
          <Act c={c} to={c.hero.cta2} id="cta2" className="ar-join" />
        </div>
        <div className="ar-head">
          {c.hero.showName || c.hero.lines.length ? (
            <h1 className="ar-giant" style={giant}>
              {word}
            </h1>
          ) : null}
          {c.brandSub ? <p className="ar-spaced">{c.brandSub}</p> : null}
        </div>
        <div className="ar-mid">
          <div className="ar-copy">
            {c.hero.pill ? <span className="ar-pill">{c.hero.pill}</span> : null}
            {c.hero.sub ? <p className="ar-sub">{c.hero.sub}</p> : null}
            <Act c={c} to={c.hero.cta} id="cta" className="ar-btn light">
              {c.hero.cta.label}
              <i>
                <ArrowRight />
              </i>
            </Act>
          </div>
          {/* Short numbers on the cover: "10 mil+ Alunos ativos" (first word is the number). */}
          {c.strip.length ? (
            <div className="ar-nums" data-edit="premium:nav">
              {c.strip.map((text, i) => {
                const [value, ...rest] = text.split(" ");
                return (
                  <div key={i}>
                    <b>{value}</b>
                    {rest.length ? <small>{rest.join(" ")}</small> : null}
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
        {c.hero.card.name ? (
          <Act c={c} to={{ label: c.hero.card.name, href: c.hero.card.href }} id="hero-card" className="ar-tagline">
            {c.hero.card.label ? <small>{c.hero.card.label}</small> : null}
            <b>{c.hero.card.name}</b>
          </Act>
        ) : null}
      </div>
    ),
    // Centred manifesto, then the video card with the trainer.
    text:
      c.about.title || c.about.body || c.about.image ? (
        <div className="ar-manifesto">
          {c.about.label ? <span className="ar-label mid">{c.about.label}</span> : null}
          {c.about.title ? (
            <h2 className="ar-h up">
              <Lines lines={split(c.about.title)} />
            </h2>
          ) : null}
          {c.about.body ? <p className="ar-spaced dark">{c.about.body}</p> : null}
          {c.about.image ? (
            <div className="ar-video">
              <span className="ar-tint">
                <Img src={c.about.image} alt="" />
                <i>
                  <Play />
                </i>
              </span>
              {c.about.quote || c.about.author ? (
                <div>
                  {c.about.author ? <small>{c.about.author}</small> : null}
                  {c.about.quote ? <b>{c.about.quote}</b> : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null,
    catalog:
      items.length || c.catalog.title ? (
        <div className="ar-sec">
          <div className="ar-sec-top">
            <div>
              {c.catalog.label ? <span className="ar-label">{c.catalog.label}</span> : null}
              {c.catalog.title ? (
                <h2 className="ar-h">
                  <Lines lines={split(c.catalog.title)} />
                </h2>
              ) : null}
            </div>
          </div>
          {items.length ? (
            <div className="ar-grid">
              {items.map((block) => {
                const [value, unit] = block.price.split("/").map((s) => s.trim());
                return (
                  <Item key={block.id} c={c} block={block} className="ar-class">
                    <span className="ar-tint">
                      <Img src={block.imageUrl} alt={block.title} />
                    </span>
                    <i>
                      <ArrowRight />
                    </i>
                    <span className="ar-class-txt">
                      {block.label ? <small>{block.label}</small> : null}
                      <b>{block.title}</b>
                      {value ? (
                        <em>
                          {value}
                          {unit ? <u> / {unit}</u> : null}
                        </em>
                      ) : null}
                    </span>
                  </Item>
                );
              })}
            </div>
          ) : null}
          <div className="ar-center">
            <Act c={c} to={c.catalog.more} id="catalog-all" className="ar-btn">
              {c.catalog.more.label}
              <i>
                <ArrowRight />
              </i>
            </Act>
          </div>
        </div>
      ) : null,
    feature:
      c.feature.title || c.feature.image ? (
        <div className="ar-sec">
          {c.feature.label ? <span className="ar-label">{c.feature.label}</span> : null}
          {c.feature.title ? (
            <h2 className="ar-h">
              <Lines lines={split(c.feature.title)} />
            </h2>
          ) : null}
          {c.feature.text ? <p className="ar-p">{c.feature.text}</p> : null}
          {c.feature.image || c.feature.image2 || c.feature.image3 ? (
            <div className="ar-thumbs">
              {[c.feature.image, c.feature.image2, c.feature.image3].filter(Boolean).map((src, i) => (
                <span key={i} className="ar-tint">
                  <Img src={src} alt="" />
                </span>
              ))}
            </div>
          ) : null}
          {c.chips.length && !c.hidden("premium:nav") ? (
            <div className="ar-perks" data-edit="premium:nav">
              {c.chips.map((chip, i) => (
                <Act key={i} c={c} to={chip} id={`chip-${i}`}>
                  <svg {...line}>{PERK_ICONS[i % PERK_ICONS.length]}</svg>
                  <span>{chip.label}</span>
                </Act>
              ))}
            </div>
          ) : null}
          {c.feature.tags.length ? (
            <div className="ar-zones">
              {c.feature.tags.map((text, i) => {
                const [value, ...rest] = text.split(" ");
                return (
                  <div key={i}>
                    <b>{value}</b>
                    {rest.length ? <small>{rest.join(" ")}</small> : null}
                  </div>
                );
              })}
            </div>
          ) : null}
          <Act c={c} to={{ label: c.feature.button, href: c.feature.href }} id="feature" className="ar-btn line">
            {c.feature.button}
            <i>
              <ArrowRight />
            </i>
          </Act>
        </div>
      ) : null,
    stats: c.stats.length ? (
      <div className="ar-stats">
        {c.stats.map((s, i) => (
          <div key={i}>
            {s.value ? <b>{s.value}</b> : null}
            {s.label ? <span>{s.label}</span> : null}
          </div>
        ))}
      </div>
    ) : null,
    // Steps: each row is "Title: description".
    hours:
      c.hours.days.length || c.hours.title ? (
        <div className="ar-sec mid">
          {c.hours.title ? <span className="ar-label mid">{c.hours.title}</span> : null}
          {c.hours.note ? (
            <h2 className="ar-h up sm">
              <Lines lines={split(c.hours.note)} />
            </h2>
          ) : null}
          <div className="ar-steps">
            {c.hours.days.map((day, i) => {
              const [head, ...rest] = day.label.split(":");
              return (
                <div key={i} className={`${day.highlight ? "on" : ""} ${day.closed ? "off" : ""}`}>
                  <i>
                    <svg {...line}>{STEP_ICONS[i % STEP_ICONS.length]}</svg>
                  </i>
                  <em>{String(i + 1).padStart(2, "0")}</em>
                  <span>
                    <b>{head.trim()}</b>
                    {rest.length ? <small>{rest.join(":").trim()}</small> : null}
                  </span>
                  {day.time ? <u>{day.time}</u> : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null,
    // Programme cards (photo, title, level) in a row that scrolls sideways.
    links:
      c.links.items.length || c.links.title ? (
        <div className="ar-sec">
          {c.links.label ? <span className="ar-label">{c.links.label}</span> : null}
          {c.links.title ? (
            <h2 className="ar-h">
              <Lines lines={split(c.links.title)} />
            </h2>
          ) : null}
          {c.links.items.length ? (
            <div className="ar-goals">
              {c.links.items.map((block) => (
                <Item key={block.id} c={c} block={block} className="ar-goal">
                  <span className="ar-tint">
                    <Img src={block.imageUrl} alt={block.title} />
                  </span>
                  <span className="ar-goal-txt">
                    <b>{block.title}</b>
                    {block.subtitle ? <small>{block.subtitle}</small> : null}
                  </span>
                  <i>
                    <ArrowRight />
                  </i>
                </Item>
              ))}
            </div>
          ) : null}
        </div>
      ) : null,
    // The short categories are drawn inside the structure part (icons under the photos).
    nav: null,
    promo:
      c.final.title || c.final.button ? (
        <div className="ar-final">
          {c.final.title ? (
            <h2 className="ar-h up">
              <Lines lines={split(c.final.title)} accent="" />
            </h2>
          ) : null}
          {c.final.text ? <p>{c.final.text}</p> : null}
          <Act c={c} to={{ label: c.final.button, href: c.final.href }} id="cta-final" className="ar-btn light">
            {c.final.button}
            <i>
              <ArrowRight />
            </i>
          </Act>
        </div>
      ) : null,
    footer: (
      <div className={`ar-footer ${c.doc.theme.accent.toLowerCase() === "#a01624" ? "" : "recolor"}`}>
        <div className="ar-brand">
          {c.logo ? <Img src={c.logo} alt="" className="ar-logo" /> : <Mark />}
          <span>
            <b>{c.brand}</b>
            {c.brandSub ? <small>{c.brandSub}</small> : null}
          </span>
        </div>
        <p>{c.footerText || `${c.brand} © ${new Date().getFullYear()}`}</p>
        <Socials c={c} className="ar-socials" />
        <div className="ar-giant ghost" style={{ fontSize: `clamp(40px, ${(150 / Math.max(c.brand.length, 5)).toFixed(1)}cqi, 108px)` }} aria-hidden>
          {c.brand}
        </div>
      </div>
    ),
  };
};
