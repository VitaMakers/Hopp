"use client";

import { Act, ArrowRight, Img, type SiteRender } from "./kit";
import { arena } from "./arena";

// The brand mark used when the owner has no logo: two slanted bars.
const Mark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden>
    <path d="M8.500 4H21l-2 4.500H6.500zM5.500 11h9.500l-2 4.500H8L6 20H1.500z" />
  </svg>
);

// "Forjen" shares the Arena body (manifesto, classes, structure, steps,
// programmes, footer) but has its own hero, built to match the Forjen
// reference: the giant brand word on the left and the numbers stacked at the
// top-right, beside it. Its styles live under `.site-forjen .fj-*`.
export const forjen: SiteRender = (c) => {
  const base = arena(c);
  const word = c.hero.lines.length ? c.hero.lines.join(" ") : c.brand;
  const giant = { fontSize: `clamp(28px, ${(96 / Math.max(word.length, 4)).toFixed(1)}cqi, 76px)` };
  return {
    ...base,
    hero: (
      <div className="fj-hero" style={c.hero.coverStyle}>
        {c.hero.photo ? (
          <div className="fj-photo">
            <Img src={c.hero.photo} alt={c.brand} style={c.hero.photoStyle} />
          </div>
        ) : null}
        <div className="fj-bar">
          {c.hero.showName ? (
            <div className="fj-brand">
              {c.logo ? <Img src={c.logo} alt="" className="fj-logo" /> : <Mark />}
              <span>
                <b>{c.brand}</b>
                {c.brandSub ? <small>{c.brandSub}</small> : null}
              </span>
            </div>
          ) : (
            <span />
          )}
          <Act c={c} to={c.hero.cta2} id="cta2" className="fj-join" />
        </div>
        {/* Top row: the giant brand word on the left, the numbers at the right. */}
        <div className="fj-top">
          <div className="fj-head">
            {c.hero.showName || c.hero.lines.length ? (
              <h1 className="fj-giant" style={giant}>
                {word}
              </h1>
            ) : null}
            {c.brandSub ? <p className="fj-spaced">{c.brandSub}</p> : null}
          </div>
          {c.strip.length ? (
            <div className="fj-nums" data-edit="premium:nav">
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
        {/* Below, full width: pill, line and the main button. */}
        <div className="fj-copy">
          {c.hero.pill ? <span className="fj-pill">{c.hero.pill}</span> : null}
          {c.hero.sub ? <p className="fj-sub">{c.hero.sub}</p> : null}
          <Act c={c} to={c.hero.cta} id="cta" className="fj-btn">
            {c.hero.cta.label}
            <i>
              <ArrowRight />
            </i>
          </Act>
        </div>
        {c.hero.card.name ? (
          <Act c={c} to={{ label: c.hero.card.name, href: c.hero.card.href }} id="hero-card" className="fj-tagline">
            {c.hero.card.label ? <small>{c.hero.card.label}</small> : null}
            <b>{c.hero.card.name}</b>
          </Act>
        ) : null}
      </div>
    ),
  };
};
