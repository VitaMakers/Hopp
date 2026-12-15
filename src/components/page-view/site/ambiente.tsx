"use client";

import { Act, ArrowRight, Img, Item, Lines, Play, Socials, split, type SiteRender } from "./kit";

const line = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, width: "1em", height: "1em", "aria-hidden": true };

// The brand mark used when the owner has no logo: a small house.
const House = () => (
  <svg {...line}>
    <path d="M3 11.500 12 4l9 7.500M5.500 9.500V20h13V9.500" />
  </svg>
);
// One icon per service / number / row (armchair, building, layers, trophy).
const ICONS = [
  <path key="a" d="M6.500 11V8a3 3 0 0 1 3-3h5a3 3 0 0 1 3 3v3M4 12.500a2 2 0 0 1 4 0V15h8v-2.500a2 2 0 0 1 4 0V18H4zM6.500 18v2M17.500 18v2" />,
  <path key="b" d="M5 20V5h9v15M14 9h5v11M3.500 20h17M8 8.500h3M8 12h3M8 15.500h3" />,
  <path key="c" d="m12 4 8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4" />,
  <path key="d" d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5c0 3 1.500 4 3 4M16 6h3c0 3-1.500 4-3 4M12 13v4M8.500 20h7M10 17h4" />,
];

// "Ambiente" — interior design, cream page with brown surfaces. Reference: an
// interiors landing (giant brand word behind the armchair on a brown cover
// with a curved base, service cards, impact numbers, featured projects).
export const ambiente: SiteRender = (c) => {
  const items = c.catalog.items;
  const giant = { fontSize: `clamp(46px, ${(150 / Math.max(c.brand.length, 4)).toFixed(1)}cqi, 150px)` };
  return {
    hero: (
      <div className="am-hero">
        <div className={`am-cover ${c.hero.cutout ? "cut" : ""} ${c.hero.photo ? "" : "nop"}`} style={c.hero.coverStyle}>
          <div className="am-bar">
            {c.hero.showName ? (
              <div className="am-brand">
                {c.logo ? <Img src={c.logo} alt="" className="am-logo" /> : <House />}
                <b>{c.brand}</b>
              </div>
            ) : (
              <span />
            )}
            <Socials c={c} className="am-socials" max={2} />
          </div>
          {c.hero.showName ? (
            <div className="am-giant" style={giant} aria-hidden>
              {c.brand}
            </div>
          ) : null}
          {c.hero.photo ? (
            <div className="am-photo">
              <Img src={c.hero.photo} alt={c.brand} style={c.hero.cutout ? undefined : c.hero.photoStyle} />
            </div>
          ) : null}
          <div className="am-intro">
            {c.hero.pill ? <span className="am-tag">{c.hero.pill}</span> : null}
            {c.hero.lines.length ? (
              <h1 className="am-title">
                <Lines lines={c.hero.lines} accent="" />
              </h1>
            ) : null}
            {c.hero.sub ? <p className="am-sub">{c.hero.sub}</p> : null}
            {c.hero.cta.label || c.hero.cta2.label ? (
              <div className="am-btns">
                <Act c={c} to={c.hero.cta} id="cta" className="am-btn">
                  {c.hero.cta.label} <ArrowRight />
                </Act>
                <Act c={c} to={c.hero.cta2} id="cta2" className="am-btn line">
                  {c.hero.cta2.label} <ArrowRight />
                </Act>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    // Service cards, alternating brown and light.
    links:
      c.links.items.length || c.links.title ? (
        <div className="am-sec">
          {c.links.label ? <span className="am-tag">{c.links.label}</span> : null}
          {c.links.title ? (
            <h2 className="am-h lead">
              <Lines lines={split(c.links.title)} accent="" />
            </h2>
          ) : null}
          {c.links.items.length ? (
            <div className="am-cards">
              {c.links.items.map((block, i) => (
                <Item key={block.id} c={c} block={block} className={`am-card ${i % 2 ? "soft" : ""}`}>
                  {block.imageUrl ? (
                    <span className="am-card-img">
                      <Img src={block.imageUrl} alt="" />
                    </span>
                  ) : (
                    <svg {...line}>{ICONS[i % ICONS.length]}</svg>
                  )}
                  <b>{block.title}</b>
                  {block.subtitle ? <small>{block.subtitle}</small> : null}
                  <i>
                    <ArrowRight />
                  </i>
                </Item>
              ))}
            </div>
          ) : null}
        </div>
      ) : null,
    // "Our impact": tag, big title, text, then the studio card (photo + name).
    text:
      c.about.title || c.about.body || c.about.image ? (
        <div className="am-sec">
          {c.about.label ? <span className="am-tag">{c.about.label}</span> : null}
          {c.about.title ? (
            <h2 className="am-h up">
              <Lines lines={split(c.about.title)} accent="" />
            </h2>
          ) : null}
          {c.about.body ? <p className="am-p">{c.about.body}</p> : null}
          {c.about.image ? (
            <div className="am-video">
              <span>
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
    stats: c.stats.length ? (
      <div className="am-stats">
        {c.stats.map((s, i) => (
          <div key={i}>
            <i>
              <svg {...line}>{ICONS[i % ICONS.length]}</svg>
            </i>
            <span>
              {s.value ? <b>{s.value}</b> : null}
              {s.label ? <small>{s.label}</small> : null}
            </span>
          </div>
        ))}
      </div>
    ) : null,
    catalog:
      items.length || c.catalog.title ? (
        <div className="am-sec">
          {c.catalog.label ? <span className="am-tag">{c.catalog.label}</span> : null}
          {c.catalog.title ? (
            <h2 className="am-h up rule">
              <Lines lines={split(c.catalog.title)} accent="" />
            </h2>
          ) : null}
          {items.length ? (
            <div className="am-grid">
              {items.map((block) => (
                <Item key={block.id} c={c} block={block} className="am-proj">
                  <span className="am-proj-img">
                    <Img src={block.imageUrl} alt={block.title} />
                  </span>
                  <span className="am-proj-row">
                    <span>
                      <b>{block.title}</b>
                      {block.label ? <small>{block.label}</small> : null}
                      {block.price ? <em>{block.price}</em> : null}
                    </span>
                    {block.buttonText ? (
                      <u>
                        {block.buttonText} <ArrowRight />
                      </u>
                    ) : null}
                  </span>
                </Item>
              ))}
            </div>
          ) : null}
        </div>
      ) : null,
    // "Why choose us": big photo with a chip, then title, text and button.
    feature:
      c.feature.title || c.feature.image ? (
        <div className="am-sec">
          {c.feature.image ? (
            <div className="am-wide">
              <Img src={c.feature.image} alt={c.feature.title} />
              {c.feature.tag ? <span>{c.feature.tag}</span> : null}
            </div>
          ) : null}
          {c.feature.label ? <span className="am-tag top">{c.feature.label}</span> : null}
          <div className="am-why">
            {c.feature.big ? <strong>{c.feature.big}</strong> : null}
            {c.feature.title ? (
              <h2 className="am-h big">
                <Lines lines={split(c.feature.title)} accent="" />
              </h2>
            ) : null}
          </div>
          {c.feature.text ? <p className="am-p">{c.feature.text}</p> : null}
          <Act c={c} to={{ label: c.feature.button, href: c.feature.href }} id="feature" className="am-btn dark">
            {c.feature.button} <ArrowRight />
          </Act>
        </div>
      ) : null,
    // Rows with a big number on the right: "Title: description" + number.
    hours:
      c.hours.days.length || c.hours.title ? (
        <div className="am-sec">
          {c.hours.title ? <span className="am-tag">{c.hours.title}</span> : null}
          {c.hours.note ? (
            <h2 className="am-h mid">
              <Lines lines={split(c.hours.note)} accent="" />
            </h2>
          ) : null}
          <div className="am-rows">
            {c.hours.days.map((day, i) => {
              const [head, ...rest] = day.label.split(":");
              return (
                <div key={i} className={`${day.highlight ? "on" : ""} ${day.closed ? "off" : ""}`}>
                  <i>
                    <svg {...line}>{ICONS[i % ICONS.length]}</svg>
                  </i>
                  <span>
                    <b>{head.trim()}</b>
                    {rest.length ? <small>{rest.join(":").trim()}</small> : null}
                  </span>
                  {day.time ? <em>{day.time}</em> : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null,
    nav: c.chips.length ? (
      <div className="am-sec">
        {c.chipsTitle ? <h2 className="am-h mid">{c.chipsTitle}</h2> : null}
        <div className="am-chips">
          {c.chips.map((chip, i) => (
            <Act key={i} c={c} to={chip} id={`chip-${i}`} className={i === 0 ? "on" : undefined} />
          ))}
        </div>
      </div>
    ) : null,
    promo:
      c.final.title || c.final.button ? (
        <div className="am-final">
          {c.final.title ? (
            <h2 className="am-h big">
              <Lines lines={split(c.final.title)} accent="" />
            </h2>
          ) : null}
          {c.final.text ? <p>{c.final.text}</p> : null}
          <Act c={c} to={{ label: c.final.button, href: c.final.href }} id="cta-final" className="am-btn">
            {c.final.button} <ArrowRight />
          </Act>
        </div>
      ) : null,
    footer: (
      <div className={`am-footer ${c.doc.theme.accent.toLowerCase() === "#855339" ? "" : "recolor"}`}>
        <div className="am-brand">
          {c.logo ? <Img src={c.logo} alt="" className="am-logo" /> : <House />}
          <b>{c.brand}</b>
        </div>
        <p>{c.footerText || c.brandSub || `${c.brand} © ${new Date().getFullYear()}`}</p>
        <Socials c={c} className="am-socials" />
        <div className="am-giant ghost" style={{ fontSize: `clamp(40px, ${(170 / Math.max(c.brand.length, 5)).toFixed(1)}cqi, 130px)` }} aria-hidden>
          {c.brand}
        </div>
      </div>
    ),
  };
};
