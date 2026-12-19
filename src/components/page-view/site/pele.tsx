"use client";

import { Act, ArrowRight, Heart, Img, Item, Lines, Play, SiteHeroVideo, Socials, split, type SiteRender } from "./kit";

const line = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, width: "1em", height: "1em", "aria-hidden": true };

// The brand mark used when the owner has no logo: a small flower.
const Flower = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden>
    {[0, 60, 120, 180, 240, 300].map((deg) => (
      <ellipse key={deg} cx="12" cy="6" rx="2.6" ry="4.4" transform={`rotate(${deg} 12 12)`} />
    ))}
  </svg>
);
// One icon per benefit (drop, shield, sparkle, leaf) and per step (list, dna, flask).
const BENEFIT_ICONS = [
  <path key="a" d="M12 3.500s6 6.300 6 10.500a6 6 0 0 1-12 0c0-4.200 6-10.500 6-10.500z" />,
  <path key="b" d="M12 3.500 5 6v5.500c0 4.300 2.900 7.400 7 9 4.100-1.600 7-4.700 7-9V6zM9 12l2.200 2.200L15.200 10" />,
  <path key="c" d="M12 4c.600 4.600 3.400 7.400 8 8-4.600.600-7.400 3.400-8 8-.600-4.600-3.400-7.400-8-8 4.600-.600 7.400-3.400 8-8z" />,
  <path key="d" d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14zM5 19l8-8" />,
];
const STEP_ICONS = [
  <path key="a" d="M8 5h8v3H8zM6 6.500H5v14h14v-14h-1M8.500 12.500l1.500 1.500 3-3M8.500 17h7" />,
  <path key="b" d="M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9M9.500 6.500h5M9.500 17.500h5" />,
  <path key="c" d="M9.500 3.500h5M10.500 3.500v6L5.500 19a1 1 0 0 0 .900 1.500h11.200a1 1 0 0 0 .900-1.500l-5-9.500v-6M8 15h8" />,
];

// "Pele" — skincare, cream page with crimson surfaces. Reference: a skincare
// landing (rounded crimson cover with the face on the right, results bento,
// numbers row, tall image cards, numbered steps, favourites grid).
export const pele: SiteRender = (c) => {
  const items = c.catalog.items;
  return {
    hero: (
      <div className="pl-hero">
        <div className="pl-bar">
          {c.hero.showName ? (
            <div className="pl-brand">
              {c.logo ? <Img src={c.logo} alt="" className="pl-logo" /> : <Flower />}
              <b>{c.brand}</b>
            </div>
          ) : (
            <span />
          )}
          <Socials c={c} className="pl-socials" max={2} />
        </div>
        <div className={`pl-cover ${c.hero.photo || c.hero.video ? "" : "nop"}`} style={c.hero.coverStyle}>
          {c.hero.video ? (
            <div className="pl-photo">
              <SiteHeroVideo src={c.hero.video} poster={c.hero.photo} className="pl-video" style={c.hero.photoStyle} />
            </div>
          ) : c.hero.photo ? (
            <div className="pl-photo">
              <Img src={c.hero.photo} alt={c.brand} style={c.hero.photoStyle} />
            </div>
          ) : null}
          <div className="pl-cover-in">
            {c.hero.pill ? <span className="pl-mono">{c.hero.pill}</span> : null}
            {c.hero.lines.length ? (
              <h1 className="pl-title">
                <Lines lines={c.hero.lines} accent="" />
              </h1>
            ) : null}
            {c.hero.sub ? <p className="pl-sub">{c.hero.sub}</p> : null}
            {c.hero.cta.label || c.hero.cta2.label ? (
              <div className="pl-btns">
                <Act c={c} to={c.hero.cta} id="cta" className="pl-btn light">
                  {c.hero.cta.label} <ArrowRight />
                </Act>
                <Act c={c} to={c.hero.cta2} id="cta2" className="pl-play">
                  <i>
                    <Play />
                  </i>
                </Act>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    // Results bento: crimson result card, texture card and the benefits list.
    feature:
      c.feature.title || c.feature.big || c.feature.image || c.strip.length ? (
        <div className="pl-bento">
          {c.feature.title || c.feature.big ? (
            <div className="pl-res">
              {c.feature.tag ? <span className="pl-mono">{c.feature.tag}</span> : null}
              {c.feature.title ? (
                <h2>
                  <Lines lines={split(c.feature.title)} accent="" />
                </h2>
              ) : null}
              {c.feature.big || c.feature.label || c.hero.card.price ? (
                <div className="pl-res-n">
                  {c.feature.big || c.feature.label ? (
                    <div>
                      {c.feature.big ? <b>{c.feature.big}</b> : null}
                      {c.feature.label ? <small>{c.feature.label}</small> : null}
                    </div>
                  ) : null}
                  {c.hero.card.price || c.hero.card.label ? (
                    <div>
                      {c.hero.card.price ? <b>{c.hero.card.price}</b> : null}
                      {c.hero.card.label ? <small>{c.hero.card.label}</small> : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
          {c.feature.image || c.feature.text ? (
            <div className="pl-tex">
              <i>
                <svg {...line}>{BENEFIT_ICONS[3]}</svg>
              </i>
              {c.feature.image ? (
                <span>
                  <Img src={c.feature.image} alt="" />
                </span>
              ) : null}
              {c.feature.text ? (
                <b>
                  <Lines lines={split(c.feature.text)} accent="" />
                </b>
              ) : null}
              {c.hero.card.name ? <small>{c.hero.card.name}</small> : null}
            </div>
          ) : null}
          {c.strip.length || c.feature.button || c.feature.image2 ? (
            <div className={`pl-ben ${c.feature.image2 ? "pic" : ""}`}>
              {c.feature.image2 ? (
                <em>
                  <Img src={c.feature.image2} alt="" />
                </em>
              ) : null}
              <div>
              {c.strip.map((word, i) => (
                <span key={i}>
                  <i>
                    <svg {...line}>{BENEFIT_ICONS[i % BENEFIT_ICONS.length]}</svg>
                  </i>
                  {word}
                </span>
              ))}
              <Act c={c} to={{ label: c.feature.button, href: c.feature.href }} id="feature" className="pl-btn sm">
                {c.feature.button} <ArrowRight />
              </Act>
              </div>
            </div>
          ) : null}
        </div>
      ) : null,
    text:
      c.about.title || c.about.body || c.about.quote ? (
        <div className="pl-sec">
          {c.about.label ? <span className="pl-label">{c.about.label}</span> : null}
          {c.about.title ? (
            <h2 className="pl-h">
              <Lines lines={split(c.about.title)} />
            </h2>
          ) : null}
          {c.about.body ? <p className="pl-p">{c.about.body}</p> : null}
        </div>
      ) : null,
    stats: c.stats.length ? (
      <div className="pl-stats">
        {c.stats.map((s, i) => (
          <div key={i}>
            {s.value ? <b>{s.value}</b> : null}
            {s.label ? <span>{s.label}</span> : null}
          </div>
        ))}
      </div>
    ) : null,
    // Tall image cards with a chip (why one formula doesn't fit everyone).
    links:
      c.links.items.length || c.links.title ? (
        <div className="pl-sec">
          {c.links.label ? <span className="pl-label plain">{c.links.label}</span> : null}
          {c.links.title ? (
            <h2 className="pl-h tight">
              <Lines lines={split(c.links.title)} accent="" />
            </h2>
          ) : null}
          {c.links.items.length ? (
            <div className="pl-talls">
              {c.links.items.map((block) => (
                <Item key={block.id} c={c} block={block} className={`pl-tall ${block.imageUrl ? "" : "noimg"}`}>
                  <Img src={block.imageUrl} alt={block.title} />
                  <span className="pl-chip">{block.title}</span>
                  <i>+</i>
                  {block.subtitle ? <small>{block.subtitle}</small> : null}
                </Item>
              ))}
            </div>
          ) : null}
        </div>
      ) : null,
    // Numbered steps. Each row is "Title: description" (the part after the
    // colon is the smaller line); the short field is a tag on the right.
    hours:
      c.hours.days.length || c.hours.title ? (
        <div className="pl-sec">
          {c.hours.title ? <span className="pl-label plain">{c.hours.title}</span> : null}
          {c.hours.note ? (
            <h2 className="pl-h up">
              <Lines lines={split(c.hours.note)} />
            </h2>
          ) : null}
          <div className="pl-steps">
            {c.hours.days.map((day, i) => {
              const [head, ...rest] = day.label.split(":");
              return (
                <div key={i} className={`${day.highlight ? "on" : ""} ${day.closed ? "off" : ""}`}>
                  <em>{String(i + 1).padStart(2, "0")}</em>
                  <i>
                    <svg {...line}>{STEP_ICONS[i % STEP_ICONS.length]}</svg>
                  </i>
                  <span>
                    <b>{head.trim()}</b>
                    {rest.length ? <small>{rest.join(":").trim()}</small> : null}
                  </span>
                  <u>{day.time || "+"}</u>
                </div>
              );
            })}
          </div>
        </div>
      ) : null,
    catalog:
      items.length || c.catalog.title ? (
        <div className="pl-sec">
          {!c.hidden("premium:text") && (c.about.image || c.about.quote) ? (
            <div className="pl-quote" data-edit="premium:text">
              <u>{c.brand}</u>
              {c.about.quote ? (
                <p>
                  <Lines lines={split(c.about.quote)} accent="it" />
                </p>
              ) : null}
              {c.about.image ? (
                <span>
                  <Img src={c.about.image} alt="" />
                </span>
              ) : null}
              {c.about.author ? <small>{c.about.author}</small> : null}
            </div>
          ) : null}
          {c.catalog.label ? <span className="pl-label">{c.catalog.label}</span> : null}
          {c.catalog.title ? (
            <h2 className="pl-h serif">
              <Lines lines={split(c.catalog.title)} accent="" />
            </h2>
          ) : null}
          {items.length ? (
            <div className="pl-grid">
              {items.map((block, i) => (
                <Item key={block.id} c={c} block={block} className={`pl-prod ${i === 1 ? "on" : ""}`}>
                  <span className="pl-prod-img">
                    <Img src={block.imageUrl} alt={block.title} />
                    <Heart />
                  </span>
                  <b>{block.title}</b>
                  {block.description ? <small>{block.description}</small> : null}
                  {block.price ? <em>{block.price}</em> : null}
                </Item>
              ))}
            </div>
          ) : null}
          <div className="pl-center">
            <Act c={c} to={c.catalog.more} id="catalog-all" className="pl-btn">
              {c.catalog.more.label} <ArrowRight />
            </Act>
          </div>
        </div>
      ) : null,
    nav: c.chips.length ? (
      <div className="pl-sec">
        {c.chipsTitle ? (
          <h2 className="pl-h serif low">
            <Lines lines={split(c.chipsTitle)} accent="" />
          </h2>
        ) : null}
        <div className="pl-cats">
          {c.chips.map((chip, i) => (
            <Act key={i} c={c} to={chip} id={`chip-${i}`}>
              {chip.label} <ArrowRight />
            </Act>
          ))}
        </div>
      </div>
    ) : null,
    promo:
      c.final.title || c.final.button ? (
        <div className="pl-final">
          {c.final.title ? (
            <h2>
              <Lines lines={split(c.final.title)} accent="it" />
            </h2>
          ) : null}
          {c.final.text ? <p>{c.final.text}</p> : null}
          <Act c={c} to={{ label: c.final.button, href: c.final.href }} id="cta-final" className="pl-btn light">
            {c.final.button} <ArrowRight />
          </Act>
        </div>
      ) : null,
    footer: (
      <div className={`pl-footer ${c.doc.theme.accent.toLowerCase() === "#a5121f" ? "" : "recolor"}`}>
        <div className="pl-brand">
          {c.logo ? <Img src={c.logo} alt="" className="pl-logo" /> : <Flower />}
          <b>{c.brand}</b>
        </div>
        <p>{c.footerText || c.brandSub || `${c.brand} © ${new Date().getFullYear()}`}</p>
        <Socials c={c} className="pl-socials" />
        <div className="pl-giant" style={{ fontSize: `clamp(40px, ${(170 / Math.max(c.brand.length, 5)).toFixed(1)}cqi, 104px)` }} aria-hidden>
          {c.brand}
        </div>
      </div>
    ),
  };
};
