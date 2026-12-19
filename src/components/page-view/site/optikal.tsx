"use client";

import { Act, ArrowRight, Img, Item, Lines, Socials, split, type SiteRender } from "./kit";

// The brand mark used when the owner has no logo: a pair of lenses.
const Mark = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="1em" height="1em" aria-hidden>
    <circle cx="7" cy="13" r="4" />
    <circle cx="17" cy="13" r="4" />
    <path d="M11 12.5c.6-.6 1.4-.6 2 0M2.5 11l2-2.5M21.5 11l-2-2.5" strokeLinecap="round" />
  </svg>
);

// "Optikal" — eyewear studio. Reference: a bold black + lime-green shop, the
// name huge on a dark cover with the glasses in a panel, technical mono labels
// in brackets, a product grid ("NEW VISION (+04)") and a vibrant final block.
export const optikal: SiteRender = (c) => {
  const items = c.catalog.items;
  const word = c.hero.lines.length ? c.hero.lines.join(" ") : "Stand out.";
  const giant = { fontSize: `clamp(52px, ${(150 / Math.max(word.replace(/\n/g, " ").length, 5)).toFixed(1)}cqi, 108px)` };
  const markSize = { fontSize: `clamp(52px, ${(142 / Math.max(c.brand.length, 5)).toFixed(1)}cqi, 112px)` };
  return {
    hero: (
      <div className="op-hero" style={c.hero.coverStyle}>
        {/* Black top band with the OPTIKAL wordmark. */}
        <div className="op-band">
          <div className="op-top">
            <div className="op-brand">
              {c.logo ? <Img src={c.logo} alt="" className="op-logo" /> : <Mark />}
              {c.brandSub ? <small>{c.brandSub}</small> : null}
            </div>
            <Act c={c} to={c.hero.cta2} id="cta2" className="op-link" />
          </div>
          {c.hero.showName ? (
            <h2 className="op-wordmark" style={markSize}>
              {c.brand}
            </h2>
          ) : null}
        </div>
        {/* Mint cover: "STAND OUT." with the glasses photo. */}
        <div className="op-cover">
          <div className="op-cover-grid">
            <div className="op-cover-txt">
              <h1 className="op-giant op-stand" style={giant}>
                <Lines lines={c.hero.lines.length ? c.hero.lines : ["Stand", "out."]} accent="" />
              </h1>
              {c.hero.pill ? <span className="op-tag">{c.hero.pill}</span> : null}
              {c.hero.sub ? <p className="op-sub">{c.hero.sub}</p> : null}
              <Act c={c} to={c.hero.cta} id="cta" className="op-btn">
                {c.hero.cta.label}
                <i>
                  <ArrowRight />
                </i>
              </Act>
            </div>
            {c.hero.photo ? (
              <div className="op-media">
                <Img src={c.hero.photo} alt={c.brand} style={c.hero.photoStyle} />
                {c.hero.card.name ? (
                  <Act c={c} to={{ label: c.hero.card.name, href: c.hero.card.href }} id="hero-card" className="op-badge">
                    {c.hero.card.label ? <small>{c.hero.card.label}</small> : null}
                    <b>{c.hero.card.name}</b>
                  </Act>
                ) : null}
              </div>
            ) : null}
          </div>
          {c.strip.length ? (
            <div className="op-nums" data-edit="premium:nav">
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
      </div>
    ),
    // Manifesto with the big lime statement and a lifestyle photo.
    text:
      c.about.title || c.about.body || c.about.image ? (
        <div className="op-manifesto">
          <div className="op-man-txt">
            {c.about.label ? <span className="op-label">[ {c.about.label} ]</span> : null}
            {c.about.title ? (
              <h2 className="op-h">
                <Lines lines={split(c.about.title)} />
              </h2>
            ) : null}
            {c.about.body ? <p className="op-p">{c.about.body}</p> : null}
            {c.about.author || c.about.quote ? (
              <Act c={c} to={{ label: c.about.author, href: c.hero.cta2.href }} id="about" className="op-ghost">
                {c.about.author || c.about.quote}
                <i>
                  <ArrowRight />
                </i>
              </Act>
            ) : null}
          </div>
          {c.about.image ? (
            <div className="op-man-img">
              <Img src={c.about.image} alt="" />
              {c.about.quote ? <span className="op-chip">{c.about.quote}</span> : null}
            </div>
          ) : null}
        </div>
      ) : null,
    // "NEW VISION (+04)" — the product grid with price, on light.
    catalog:
      items.length || c.catalog.title ? (
        <div className="op-sec">
          <div className="op-sec-top">
            {c.catalog.label ? <span className="op-label">{c.catalog.label}</span> : null}
            {c.catalog.title ? (
              <h2 className="op-h">
                <Lines lines={split(c.catalog.title)} />
              </h2>
            ) : null}
          </div>
          {items.length ? (
            <div className="op-grid">
              {items.map((block, i) => (
                <Item key={block.id} c={c} block={block} className="op-card">
                  <span className="op-card-img">
                    <Img src={block.imageUrl} alt={block.title} />
                    <u>{String(i + 1).padStart(2, "0")}</u>
                  </span>
                  <span className="op-card-txt">
                    <b>{block.title}</b>
                    {block.price ? <em>{block.price}</em> : null}
                  </span>
                </Item>
              ))}
            </div>
          ) : null}
          <div className="op-center">
            <Act c={c} to={c.catalog.more} id="catalog-all" className="op-btn dark">
              {c.catalog.more.label}
              <i>
                <ArrowRight />
              </i>
            </Act>
          </div>
        </div>
      ) : null,
    // Lens technology: dark block with the "V0.1" badge motif and thumbs.
    feature:
      c.feature.title || c.feature.image ? (
        <div className="op-lens">
          {c.feature.label ? <span className="op-label light">[ {c.feature.label} ]</span> : null}
          {c.feature.title ? (
            <h2 className="op-h light">
              <Lines lines={split(c.feature.title)} />
            </h2>
          ) : null}
          <div className="op-lens-badge">
            <span className="op-v">V0.1</span>
            {c.feature.image ? <Img src={c.feature.image} alt="" /> : null}
          </div>
          {c.feature.text ? <p className="op-p light">{c.feature.text}</p> : null}
          {c.feature.tags.length ? (
            <div className="op-specs">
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
          {c.chips.length && !c.hidden("premium:nav") ? (
            <div className="op-chips" data-edit="premium:nav">
              {c.chips.map((chip, i) => (
                <Act key={i} c={c} to={chip} id={`chip-${i}`} className="op-chip-item">
                  {chip.label}
                </Act>
              ))}
            </div>
          ) : null}
          <Act c={c} to={{ label: c.feature.button, href: c.feature.href }} id="feature" className="op-btn">
            {c.feature.button}
            <i>
              <ArrowRight />
            </i>
          </Act>
        </div>
      ) : null,
    // Most wanted models (photo cards in a side-scrolling row).
    links:
      c.links.items.length || c.links.title ? (
        <div className="op-sec">
          <div className="op-sec-top">
            {c.links.label ? <span className="op-label">{c.links.label}</span> : null}
            {c.links.title ? (
              <h2 className="op-h">
                <Lines lines={split(c.links.title)} />
              </h2>
            ) : null}
          </div>
          {c.links.items.length ? (
            <div className="op-rail">
              {c.links.items.map((block) => (
                <Item key={block.id} c={c} block={block} className="op-rail-card">
                  <span className="op-rail-img">
                    <Img src={block.imageUrl} alt={block.title} />
                  </span>
                  <span className="op-rail-txt">
                    <b>{block.title}</b>
                    {block.subtitle ? <small>{block.subtitle}</small> : null}
                    <i>
                      <ArrowRight />
                    </i>
                  </span>
                </Item>
              ))}
            </div>
          ) : null}
        </div>
      ) : null,
    stats: c.stats.length ? (
      <div className="op-stats">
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
        <div className="op-steps-sec">
          {c.hours.title ? <span className="op-label">[ {c.hours.title} ]</span> : null}
          {c.hours.note ? (
            <h2 className="op-h">
              <Lines lines={split(c.hours.note)} />
            </h2>
          ) : null}
          <div className="op-steps">
            {c.hours.days.map((day, i) => {
              const [head, ...rest] = day.label.split(":");
              return (
                <div key={i}>
                  <em>{String(i + 1).padStart(2, "0")}</em>
                  <span>
                    <b>{head.trim()}</b>
                    {rest.length ? <small>{rest.join(":").trim()}</small> : null}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null,
    nav: null,
    // Final: vibrant lime block with the big uppercase slogan.
    promo:
      c.final.title || c.final.button ? (
        <div className="op-final">
          {c.final.title ? (
            <h2 className="op-giant sm">
              <Lines lines={split(c.final.title)} accent="" />
            </h2>
          ) : null}
          {c.final.text ? <p>{c.final.text}</p> : null}
          <Act c={c} to={{ label: c.final.button, href: c.final.href }} id="cta-final" className="op-btn dark">
            {c.final.button}
            <i>
              <ArrowRight />
            </i>
          </Act>
        </div>
      ) : null,
    footer: (
      <div className="op-footer">
        <div className="op-brand">
          {c.logo ? <Img src={c.logo} alt="" className="op-logo" /> : <Mark />}
          <span>
            <b>{c.brand}</b>
            {c.brandSub ? <small>{c.brandSub}</small> : null}
          </span>
        </div>
        <p>{c.footerText || `${c.brand} © ${new Date().getFullYear()}`}</p>
        <Socials c={c} className="op-socials" />
        <div className="op-giant ghost" style={{ fontSize: `clamp(44px, ${(150 / Math.max(c.brand.length, 5)).toFixed(1)}cqi, 120px)` }} aria-hidden>
          {c.brand}
        </div>
      </div>
    ),
  };
};
