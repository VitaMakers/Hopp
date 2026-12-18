"use client";

import { createContext, Fragment, useContext, useEffect, useState } from "react";
import { APP_NAME } from "@/lib/env";
import { canHideBrand, showsBadge } from "@/lib/entitlements";
import type { Block, PageDoc } from "@/lib/page/schema";
import { SOCIAL_LABELS } from "@/lib/page/constants";
import { youtubeEmbedUrl } from "@/lib/page/embed";
import { imageSrc, linkHref, socialHref, videoSrc, whatsappHref } from "@/lib/page/links";
import { SocialIcon } from "./SocialIcon";
import { track } from "./track";
import { VerifiedCheck } from "./VerifiedCheck";
import { SiteView } from "./site/SiteView";

// The four Vita premium designs. Each one mirrors the markup of the
// original template so src/app/premium.css styles it the same way.

// `still`: a thumbnail of the page. Videos don't load or play there.
type Props = { doc: PageDoc; handle?: string; plan?: string; onEdit?: (target: string) => void; still?: boolean; extra?: React.ReactNode };
export const StillContext = createContext(false);

// In the editor, premium block links open the block; a tagged area (hero,
// promo, etc.) opens its card in the Blocos tab, and anything else opens the
// model's parts there. Threaded via context to avoid passing onEdit through
// every renderer.
const PremiumEditContext = createContext<((target: string) => void) | null>(null);

// The footer credit. Profissional keeps its own brand; every other plan
// carries the Virtú.bio name (same rule as the badge).
// Whether the model footer credit (owner name + copyright) is hidden. Only
// a plan that may drop branding can hide it, so the Virtú.bio credit always
// stays on the free and Essencial plans.
export function footerHidden(doc: PageDoc, plan?: string): boolean {
  return canHideBrand(plan) && doc.premium.hideFooter;
}

function footerOwner(plan: string | undefined, name: string, handle?: string): string {
  if (showsBadge(plan)) return APP_NAME;
  return name.trim() || handle || APP_NAME;
}

// A row of the owner's social icons, in the page's own colour. Designs that
// don't draw their socials anywhere else put this in the footer.
function PremiumSocials({ doc, handle }: { doc: PageDoc; handle?: string }) {
  const socials = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);
  if (!socials.length) return null;
  return (
    <nav className="premium-socials" aria-label="Redes sociais">
      {socials.map(({ social, href }) => (
        <a key={`${social.platform}-${href}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[social.platform]} onClick={() => track(handle, { kind: "social_click", target: social.platform })}>
          <SocialIcon platform={social.platform} />
        </a>
      ))}
    </nav>
  );
}
type LinkBlock = Extract<Block, { type: "link" }>;
type ProductBlock = Extract<Block, { type: "product" }>;

const year = new Date().getFullYear();

export function visible<T extends Block["type"]>(doc: PageDoc, type: T) {
  return doc.blocks.filter((block): block is Extract<Block, { type: T }> => block.enabled && block.type === type);
}

// Readable text colour (dark or white) for a given background, by luminance.
export function textOn(hex: string): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return "#111827";
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#111827" : "#ffffff";
}

// Inline tint from a link's per-button colour. Empty keeps the model's own look.
function linkTint(buttonColor?: string): React.CSSProperties | undefined {
  if (!buttonColor) return undefined;
  return { background: buttonColor, color: textOn(buttonColor), borderColor: buttonColor };
}

// "Altura da capa": when set, every model's cover/hero uses this exact height
// instead of its default aspect ratio. 0 = automatic (the model's own size).
export function coverStyle(height: number): React.CSSProperties | undefined {
  return height ? { height, minHeight: 0, aspectRatio: "auto" } : undefined;
}

// Cover video(s): plays muted on a loop and, with 2+ videos, rotates between
// them on the same timer as the image carousel. Fills its container exactly
// like the model's cover image (it is given the same CSS class).
function HeroVideo({ videos, seconds, posX = 50, posY = 50, className }: { videos: string[]; seconds: number; posX?: number; posY?: number; className?: string }) {
  const clean = videos.map((v) => videoSrc(v)).filter((x): x is string => !!x);
  const [index, setIndex] = useState(0);
  const still = useContext(StillContext);
  useEffect(() => {
    if (still || clean.length <= 1) return;
    const timer = setInterval(() => setIndex((v) => (v + 1) % clean.length), Math.max(1, seconds) * 1000);
    return () => clearInterval(timer);
  }, [clean.length, seconds, still]);
  if (!clean.length) return null;
  if (still) return <video className={className} preload="none" muted playsInline />;
  const active = Math.min(index, clean.length - 1);
  return (
    <video
      key={clean[active]}
      src={clean[active]}
      className={className}
      style={{ objectPosition: `${posX}% ${posY}%` }}
      autoPlay
      muted
      loop
      playsInline
    />
  );
}

// True when the cover should play video instead of showing image(s).
function usesHeroVideo(premium: PremiumFields): boolean {
  return premium.heroType === "video" && premium.heroVideos.some((v) => !!videoSrc(v));
}

// object-position for cover images, from the framing sliders.
export function heroImgStyle(premium: PremiumFields, extra?: React.CSSProperties): React.CSSProperties {
  return { objectPosition: `${premium.heroPosX}% ${premium.heroPosY}%`, ...extra };
}

export function BlockLink({
  block,
  handle,
  href,
  className,
  style,
  children,
}: {
  block: { id: string; title: string; buttonColor?: string };
  handle?: string;
  href: string | null;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const onEdit = useContext(PremiumEditContext);
  // The per-button colour tints the model's native link; an explicit `style`
  // (banner/card variants) wins over it.
  const tint = linkTint(block.buttonColor);
  const merged = tint || style ? { ...tint, ...style } : undefined;
  return (
    <a
      href={href ?? "#"}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={block.title}
      className={className}
      style={merged}
      data-edit={block.id}
      onClick={(e) => {
        if (onEdit) {
          e.preventDefault();
          e.stopPropagation();
          onEdit(block.id);
          return;
        }
        if (href) track(handle, { kind: "block_click", blockId: block.id, target: href });
      }}
    >
      {children}
    </a>
  );
}

// A link inside a premium model. "Clássico" keeps the model's own markup
// (tinted live by the per-button colour, passed as `children`); "Destaque" and
// "Cartão" switch to a universal banner/card, so the format picker always
// changes the preview the moment it is clicked — the same controls as Linktree.
export function PremiumLink({ block, handle, children }: { block: LinkBlock; handle?: string; children: React.ReactNode }) {
  if (block.display === "banner") return <PremiumBanner block={block} handle={handle} />;
  if (block.display === "card") return <PremiumCard block={block} handle={handle} />;
  return <>{children}</>;
}

// "Destaque": a full-width image banner (universal across every model).
function PremiumBanner({ block, handle }: { block: LinkBlock; handle?: string }) {
  const href = linkHref(block.url);
  const thumb = imageSrc(block.imageUrl);
  const accent = block.buttonColor || block.accent || "#4f46e5";
  return (
    <BlockLink
      block={{ id: block.id, title: block.title }}
      handle={handle}
      href={href}
      className="relative flex min-h-[150px] w-full flex-col items-start justify-end overflow-hidden rounded-[18px] p-5 text-left text-white"
      style={{ background: `linear-gradient(135deg, ${accent}, #0b0b12)` }}
    >
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: `50% ${block.imagePosY}%` }} loading="lazy" />
      ) : null}
      {block.bannerShade ? <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/5" /> : null}
      <span className="relative flex flex-col items-start gap-2">
        {block.label ? (
          <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white" style={{ background: accent }}>
            {block.label}
          </span>
        ) : null}
        <span className="text-xl font-bold leading-tight">{block.title}</span>
        {block.subtitle ? <span className="text-sm opacity-85">{block.subtitle}</span> : null}
        {block.buttonText ? <span className="mt-1 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black">{block.buttonText} →</span> : null}
      </span>
    </BlockLink>
  );
}

// "Cartão": a horizontal card, white by default, recoloured by the colour picker.
function PremiumCard({ block, handle }: { block: LinkBlock; handle?: string }) {
  const href = linkHref(block.url);
  const thumb = imageSrc(block.imageUrl);
  const accent = block.accent || "#4f46e5";
  const colored = !!block.buttonColor;
  return (
    <BlockLink
      block={{ id: block.id, title: block.title }}
      handle={handle}
      href={href}
      className="flex w-full items-center gap-3 rounded-[18px] bg-white p-4 text-left text-stone-900 ring-1 ring-black/10"
      style={colored ? { background: block.buttonColor, color: textOn(block.buttonColor as string) } : undefined}
    >
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        {block.label ? (
          <span className="text-[11px] font-semibold uppercase tracking-wider" style={colored ? undefined : { color: accent }}>
            {block.label}
          </span>
        ) : null}
        <span className="font-semibold leading-snug">{block.title}</span>
        {block.subtitle ? <span className="text-sm opacity-70">{block.subtitle}</span> : null}
      </span>
      <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg text-white" style={{ background: accent }}>
        ↗
      </span>
    </BlockLink>
  );
}

export function PremiumView({ doc, handle, plan, onEdit, still = false, extra }: Props) {
  const page = (() => {
    switch (doc.theme.premium) {
      case "authority":
        return <Authority doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "spotlight":
        return <Spotlight doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "ecosystem":
        return <Ecosystem doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "catalog":
        return <Catalog doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "experience":
        return <Experience doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "store":
        return <Store doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "lookbook":
        return <Lookbook doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "mosaic":
        return <Mosaic doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "dropz":
        return <Dropz doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "promo":
        return <Promo doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "menu":
        return <Menu doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "bistro":
        return <Bistro doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "bar":
        return <Bar doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "casa":
        return <Casa doc={doc} handle={handle} plan={plan} extra={extra} />;
      case "clinic":
        return <Clinic doc={doc} handle={handle} plan={plan} extra={extra} />;
      default:
        return doc.theme.premium ? <SiteView doc={doc} handle={handle} plan={plan} extra={extra} /> : null;
    }
  })();
  if (onEdit) {
    return (
      <PremiumEditContext.Provider value={onEdit}>
        <div
          className="vita-page vita-premium-editable min-h-full cursor-pointer [&_button]:pointer-events-none"
          onClick={(e) => {
            e.preventDefault();
            // Open the nearest tagged section ("premium:<section>"); otherwise
            // just jump to the model's parts in the Blocos tab.
            const el = (e.target as HTMLElement).closest<HTMLElement>("[data-edit]");
            onEdit(el?.dataset.edit || "premium");
          }}
        >
          {page}
        </div>
      </PremiumEditContext.Provider>
    );
  }
  return (
    <StillContext.Provider value={still}>
      <div className="vita-page min-h-full">{page}</div>
    </StillContext.Provider>
  );
}

function Authority({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  return (
    <div
      className="vita-premium premium-authority"
      style={{ "--premium-bg": theme.background, "--premium-text": theme.text, "--premium-accent": theme.accent } as React.CSSProperties}
    >
      <header className="premium-profile">
        <h1>{profile.name || APP_NAME}{profile.verified ? <VerifiedCheck className="ml-1.5 inline h-[0.8em] w-[0.8em] align-middle" /> : null}</h1>
        {profile.bio ? <p>{profile.bio}</p> : null}
        <div className="premium-divider">LINKS</div>
      </header>
      <div className="premium-cards">
        {visible(doc, "link").map((block: LinkBlock) => {
          const image = imageSrc(block.imageUrl);
          return (
            <PremiumLink key={block.id} block={block} handle={handle}>
              <section
                className="premium-card"
                style={{ "--premium-accent": block.accent || theme.accent } as React.CSSProperties}
              >
                <BlockLink block={block} handle={handle} href={linkHref(block.url)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {image ? <img src={image} alt="" loading="lazy" /> : null}
                  <div className="premium-card-shade" />
                  <div className="premium-card-copy">
                    {block.label ? <span className="premium-category">{block.label}</span> : null}
                    <strong>{block.title}</strong>
                    <span className="premium-card-cta">
                      {block.buttonText || "Saiba mais"} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </BlockLink>
              </section>
            </PremiumLink>
          );
        })}
      </div>
      {extra}
      <footer className="premium-footer">
        <PremiumSocials doc={doc} handle={handle} />
        {!footerHidden(doc, plan) ? (
          <>
            <strong>{premium.footer || profile.name || APP_NAME}</strong>
            <p>
              {footerOwner(plan, profile.name, handle)} · © {year}. Todos os direitos reservados.
            </p>
          </>
        ) : null}
      </footer>
    </div>
  );
}

function Spotlight({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const cover = imageSrc(profile.coverUrl);
  const still = useContext(StillContext);
  const coverVideo = still ? null : videoSrc(profileVideo(profile));
  const site = linkHref(premium.siteUrl);
  const logo = imageSrc(profile.logo);
  const privacy = linkHref(premium.privacyUrl);
  const terms = linkHref(premium.termsUrl);
  const socials = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);
  return (
    <div
      className="vita-premium premium-spotlight"
      style={{ "--spotlight-bg": theme.background, "--spotlight-text": theme.text, "--spotlight-accent": theme.accent, "--spotlight-cover-x": `${premium.coverX}%` } as React.CSSProperties}
    >
      <header className="spotlight-hero">
        {coverVideo ? (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video className="spotlight-portrait" src={coverVideo} poster={cover ?? undefined} autoPlay muted loop playsInline style={{ objectPosition: `${premium.coverX}% ${premium.coverY}%` }} />
        ) : cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="spotlight-portrait" src={cover} alt="" style={{ objectPosition: `${premium.coverX}% ${premium.coverY}%` }} />
        ) : null}
        <div className="spotlight-hero-shade" />
        <div className="spotlight-identity">
          {premium.header === "none" ? null : premium.header === "logo" && logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="spotlight-logo" src={logo} alt={profile.name} />
          ) : (
            <h1>{profile.name || APP_NAME}{profile.verified ? <VerifiedCheck className="ml-1.5 inline h-[0.8em] w-[0.8em] align-middle" /> : null}</h1>
          )}
          <div className="spotlight-actions">
            <nav aria-label="Redes sociais">
              {socials.map(({ social, href }) => (
                <a
                  key={`${social.platform}-${href}`}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={SOCIAL_LABELS[social.platform]}
                  onClick={() => track(handle, { kind: "social_click", target: social.platform })}
                >
                  <SocialIcon platform={social.platform} />
                </a>
              ))}
            </nav>
            {site ? (
              <a
                className="spotlight-site"
                href={site}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track(handle, { kind: "social_click", target: "website" })}
              >
                {premium.siteLabel || "MEU SITE"}
              </a>
            ) : null}
          </div>
        </div>
      </header>
      <div className="spotlight-projects">
        {profile.bio ? <p className="spotlight-intro">{profile.bio}</p> : null}
        {visible(doc, "link").map((block: LinkBlock) => {
          const image = imageSrc(block.imageUrl);
          return (
            <PremiumLink key={block.id} block={block} handle={handle}>
              <section
                className="spotlight-project"
                style={{ "--spotlight-accent": block.accent || theme.accent } as React.CSSProperties}
              >
                <BlockLink block={block} handle={handle} href={linkHref(block.url)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {image ? <img src={image} alt="" loading="lazy" /> : null}
                  <div className="spotlight-project-shade" />
                  <div className="spotlight-project-copy">
                    {block.label ? <small>{block.label}</small> : null}
                    <strong>{block.title}</strong>
                    {block.buttonText ? <span>{block.buttonText} →</span> : null}
                  </div>
                </BlockLink>
              </section>
            </PremiumLink>
          );
        })}
      </div>
      {extra}
      <footer className="spotlight-footer">
        {!footerHidden(doc, plan) ? (
          <p>
            © {year} {footerOwner(plan, profile.name, handle)}. Todos os direitos reservados.
          </p>
        ) : null}
        <nav aria-label="Informações legais">
          {privacy ? <a href={privacy}>Política de Privacidade</a> : null}
          {terms ? <a href={terms}>Termos e Condições de Uso</a> : null}
        </nav>
      </footer>
    </div>
  );
}

// The page's cover video: the legacy single field, or the first video of the
// "Vídeo" cover type.
function profileVideo(profile: PageDoc["profile"]): string {
  return profile.coverVideo || (profile.coverType === "video" ? (profile.coverVideos.find(Boolean) ?? "") : "");
}

function Ecosystem({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const cover = imageSrc(profile.coverUrl);
  const still = useContext(StillContext);
  const coverVideo = still ? null : videoSrc(profileVideo(profile));
  const logo = imageSrc(profile.logo);
  const stats = visible(doc, "stats")[0]?.items.slice(0, 3) ?? [];
  return (
    <div className="vita-premium premium-ecosystem" style={{ "--eco-bg": theme.background, "--eco-text": theme.text, "--eco-accent": theme.accent } as React.CSSProperties}>
      <div className="ecosystem-inner">
        <header className="ecosystem-profile">
          <div className="ecosystem-portrait">
            {coverVideo ? (
              <video src={coverVideo} poster={cover ?? undefined} autoPlay muted loop playsInline style={{ objectPosition: `${premium.coverX}% ${premium.coverY}%` }} />
            ) : cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt="" style={{ objectPosition: `${premium.coverX}% ${premium.coverY}%` }} />
            ) : null}
            <div className="ecosystem-photo-shade" />
          </div>
          <div className="ecosystem-identity">
            {premium.header === "none" ? null : premium.header === "logo" && logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={profile.name} />
            ) : (
              <h1>{profile.name || APP_NAME}{profile.verified ? <VerifiedCheck className="ml-1.5 inline h-[0.8em] w-[0.8em] align-middle" /> : null}</h1>
            )}
            {profile.bio ? <p>{profile.bio}</p> : null}
          </div>
        </header>
        {stats.length ? (
          <section className="ecosystem-stats" aria-label="Indicadores de destaque">
            {stats.map((stat, index) => (
              <div key={index}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </section>
        ) : null}
        <section className="ecosystem-projects">
          <h2>{premium.sectionTitle || "ECOSSISTEMA"}</h2>
          {visible(doc, "link").map((block: LinkBlock) => {
            // Card: project. Banner: highlighted call. Button: plain site link.
            const role = block.display === "banner" ? "featured" : block.display === "button" ? "site" : "ecosystem";
            const logo = imageSrc(block.imageUrl);
            return (
              <article
                key={block.id}
                className={`ecosystem-card ecosystem-${role}`}
                style={{ "--eco-accent": block.accent || theme.accent } as React.CSSProperties}
              >
                <BlockLink block={block} handle={handle} href={linkHref(block.url)}>
                  {role === "ecosystem" ? (
                    <>
                      <span className="ecosystem-project-logo">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {logo ? <img src={logo} alt="" /> : <b>{block.label || "PROJETO"}</b>}
                      </span>
                      <span className="ecosystem-project-copy">
                        <strong>{block.title}</strong>
                        {block.subtitle ? <small>{block.subtitle}</small> : null}
                      </span>
                      <span className="ecosystem-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </>
                  ) : role === "featured" ? (
                    <>
                      <span className="ecosystem-feature-label">{block.label || "DESTAQUE"}</span>
                      <strong>{block.title}</strong>
                      {block.subtitle ? <p>{block.subtitle}</p> : null}
                      {block.buttonText ? <span className="ecosystem-feature-cta">{block.buttonText} →</span> : null}
                    </>
                  ) : (
                    <>
                      <span>
                        <strong>{block.title}</strong>
                        {block.subtitle ? <small>{block.subtitle}</small> : null}
                      </span>
                      <span className="ecosystem-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </>
                  )}
                </BlockLink>
              </article>
            );
          })}
        </section>
        <section className="ecosystem-closing">
          {premium.quote ? (
            <>
              <span className="ecosystem-quote-mark" aria-hidden="true">
                &ldquo;
              </span>
              <p className="ecosystem-quote">{premium.quote}</p>
            </>
          ) : null}
          {premium.about ? <p>{premium.about}</p> : null}
        </section>
        {extra}
        <footer className="ecosystem-footer">
          <PremiumSocials doc={doc} handle={handle} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {footerHidden(doc, plan) ? null : premium.header !== "none" && logo ? <img src={logo} alt={profile.name} /> : <strong>{profile.name || APP_NAME}</strong>}
          {!footerHidden(doc, plan) ? (
            <p>
              © {year} {footerOwner(plan, profile.name, handle)}. Todos os direitos reservados.
            </p>
          ) : null}
        </footer>
      </div>
    </div>
  );
}

function Experience({ doc, handle, extra }: Props) {
  const { profile, theme, premium } = doc;
  const [mode, setMode] = useState<"a" | "b">("a");
  const cover = imageSrc(profile.coverUrl);
  const coverVideo = videoSrc(profileVideo(profile));
  const logo = imageSrc(profile.logo);
  const stats = visible(doc, "stats")[0]?.items.slice(0, 3) ?? [];

  const inMode = (block: Block) =>
    block.enabled && block.type !== "stats" && (!block.audience || block.audience === "all" || block.audience === mode);
  // Group consecutive "card" links into a feature grid; everything else is a row.
  const rows: (Block | Block[])[] = [];
  for (const block of doc.blocks.filter(inMode)) {
    const isCard = block.type === "link" && block.display === "card";
    const last = rows[rows.length - 1];
    if (isCard && Array.isArray(last)) last.push(block);
    else rows.push(isCard ? [block] : block);
  }

  const toggle = (
    <div className="mt-4 flex gap-1 rounded-full bg-white/10 p-1 text-sm font-semibold">
      {(["a", "b"] as const).map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => setMode(key)}
          className={`flex-1 rounded-full px-4 py-2 transition ${mode === key ? "bg-white text-black" : "text-white/70"}`}
        >
          {key === "a" ? premium.audienceA : premium.audienceB}
        </button>
      ))}
    </div>
  );

  return (
    <div className="premium-experience mx-auto min-h-full max-w-[480px] px-4 pb-10 pt-5" style={{ background: theme.background, color: theme.text }}>
      <header className="overflow-hidden rounded-[26px] bg-white/[0.04] ring-1 ring-white/10">
        <div className="relative aspect-[5/6] w-full bg-black">
          {coverVideo ? (
            <video src={coverVideo} poster={cover ?? undefined} controls playsInline className="h-full w-full object-cover" />
          ) : cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt={profile.name} className="h-full w-full object-cover" />
          ) : null}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-4 text-center">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={profile.name} className="h-12 w-auto object-contain" />
            ) : (
              <h1 className="text-2xl font-bold">{profile.name || APP_NAME}</h1>
            )}
          </div>
        </div>
        <div className="flex items-baseline justify-between gap-3 px-5 pt-3">
          {premium.tagline ? <p className="text-sm font-medium opacity-90">{premium.tagline}</p> : <span />}
          {premium.credential ? <span className="shrink-0 text-xs uppercase tracking-wide opacity-50">{premium.credential}</span> : null}
        </div>
        {stats.length ? (
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 px-5 py-4 text-center">
            {stats.map((stat, index) => (
              <div key={index}>
                <div className="text-2xl font-bold leading-none">{stat.value}</div>
                <div className="mt-1 text-[11px] leading-tight opacity-55">{stat.label}</div>
              </div>
            ))}
          </div>
        ) : null}
      </header>

      {toggle}

      <div className="mt-5 flex flex-col gap-4">
        {rows.map((row, index) => {
          if (Array.isArray(row)) {
            return (
              <div key={index} className="grid grid-cols-2 gap-3">
                {row.map((block) => {
                  const card = block as LinkBlock;
                  return (
                    <ExpItem key={card.id} block={card} handle={handle} href={linkHref(card.url)} className="block rounded-2xl bg-white/[0.06] p-4 text-left ring-1 ring-white/10">
                      {card.label ? <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>{card.label}</span> : null}
                      <p className="font-semibold leading-snug">{card.title}</p>
                      {card.subtitle ? <p className="mt-1 text-sm opacity-55">{card.subtitle}</p> : null}
                    </ExpItem>
                  );
                })}
              </div>
            );
          }
          return <ExpBlock key={row.id} block={row} handle={handle} accent={theme.accent} />;
        })}
      </div>
      <PremiumSocials doc={doc} handle={handle} />
      {extra}
    </div>
  );
}

// One block inside the "experience" body (headline, text, video, banner or CTA).
function ExpBlock({ block, handle, accent }: { block: Block; handle?: string; accent: string }) {
  if (block.type === "heading") {
    return <h2 className="text-3xl font-bold leading-tight [font-family:var(--heading-font)]">{block.text}</h2>;
  }
  if (block.type === "text") {
    return <p className={`whitespace-pre-line ${block.style === "footer" ? "text-xs opacity-40" : "text-[15px] opacity-70"}`}>{block.text}</p>;
  }
  if (block.type === "youtube") {
    const src = youtubeEmbedUrl(block.url);
    return src ? <iframe src={src} title="Vídeo" className="aspect-video w-full rounded-2xl" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /> : null;
  }
  if (block.type === "link") {
    const href = linkHref(block.url);
    const wa = /wa\.me|whatsapp/i.test(block.url);
    if (block.display === "banner") {
      const image = imageSrc(block.imageUrl);
      return (
        <ExpItem block={block} handle={handle} href={href} className="relative flex min-h-[150px] flex-col items-start justify-end overflow-hidden rounded-2xl p-5 text-left ring-1 ring-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {image ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" /> : null}
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/20" />
          <span className="relative">
            {block.label ? <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: accent }}>{block.label}</span> : null}
            <span className="block text-xl font-bold">{block.title}</span>
            {block.buttonText ? <span className="mt-2 inline-block rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black">{block.buttonText}</span> : null}
          </span>
        </ExpItem>
      );
    }
    if (block.highlight) {
      // Primary CTA: a white pill.
      return (
        <ExpItem block={block} handle={handle} href={href} className="flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 text-center font-semibold text-black">
          {wa ? <SocialIcon platform="whatsapp" className="h-5 w-5" /> : null}
          {block.title}
        </ExpItem>
      );
    }
    // Secondary link: text with an arrow.
    return (
      <ExpItem block={block} handle={handle} href={href} className="flex items-center gap-1 text-sm font-semibold opacity-80">
        {block.title} <span aria-hidden="true">›</span>
      </ExpItem>
    );
  }
  return null;
}

function ExpItem({ block, handle, href, className, children }: { block: LinkBlock; handle?: string; href: string | null; className: string; children: React.ReactNode }) {
  return (
    <BlockLink block={block} handle={handle} href={href} className={className}>
      {children}
    </BlockLink>
  );
}

function Catalog({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const lines = (premium.heading || "Conheça meus produtos").split("\n").filter(Boolean).slice(0, 6);
  const whatsapp = whatsappHref(profile.floatingWhatsapp, "");
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(premium.email) ? premium.email : "";
  return (
    <div
      className="vita-premium premium-catalog"
      style={
        {
          "--catalog-bg": theme.background,
          "--catalog-text": theme.text,
          "--catalog-accent": theme.accent,
        } as React.CSSProperties
      }
    >
      <div className="catalog-inner">
        <header className="catalog-header">
          <span className="catalog-brand">≠ {profile.name}</span>
          <h1>
            {lines.map((line, index) => (
              <span key={index} className={index === lines.length - 1 ? "catalog-highlight" : undefined}>
                {line}
              </span>
            ))}
          </h1>
          {profile.bio ? <p>{profile.bio}</p> : null}
        </header>
        <section className="catalog-products" aria-label="Produtos e serviços">
          {visible(doc, "product").map((block: ProductBlock) => {
            const href = linkHref(block.url);
            const image = imageSrc(block.imageUrl);
            return (
              <article key={block.id} className="catalog-product">
                {image ? (
                  <BlockLink block={block} handle={handle} href={href} className="catalog-product-image">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt={block.title} loading="lazy" />
                  </BlockLink>
                ) : null}
                <div className="catalog-product-body">
                  <div className="catalog-product-copy">
                    {block.label ? <span className="catalog-product-label">{block.label}</span> : null}
                    <h2>{block.title}</h2>
                    {block.description ? <p>{block.description}</p> : null}
                  </div>
                  <BlockLink block={block} handle={handle} href={href} className="catalog-product-cta">
                    {block.buttonText || "SAIBA MAIS"} →
                  </BlockLink>
                </div>
              </article>
            );
          })}
        </section>
        {extra}
        <footer className="catalog-footer">
          <PremiumSocials doc={doc} handle={handle} />
          {whatsapp || email ? (
            <p>
              {whatsapp ? (
                <>
                  Dúvidas?{" "}
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                    Falar no WhatsApp
                  </a>
                </>
              ) : null}
              {whatsapp && email ? " · " : null}
              {email ? (
                <>
                  Contato: <a href={`mailto:${email}`}>{email}</a>
                </>
              ) : null}
            </p>
          ) : null}
          {!footerHidden(doc, plan) ? (
            <p>
              © {footerOwner(plan, profile.name, handle)} · Todos os direitos reservados · {year}
            </p>
          ) : null}
          {whatsapp ? <p>{premium.contactLabel || "Fale comigo"}</p> : null}
        </footer>
      </div>
      {whatsapp ? (
        <a
          className="catalog-contact-float"
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={premium.contactLabel || "Falar no WhatsApp"}
          onClick={() => track(handle, { kind: "social_click", target: "whatsapp" })}
        >
          <SocialIcon platform="whatsapp" />
        </a>
      ) : null}
    </div>
  );
}

/* ---------- Store (e-commerce / Black Friday) ---------- */
type PremiumFields = PageDoc["premium"];
type HeroSlide = PremiumFields["heroSlides"][number];

function Store({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const products = visible(doc, "product");
  const whatsapp = whatsappHref(profile.floatingWhatsapp, "");
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  return (
    <div
      className="vita-premium premium-store"
      style={
        {
          "--store-bg": theme.background,
          "--store-text": theme.text,
          "--store-accent": theme.accent,
        } as React.CSSProperties
      }
    >
      <div className="store-inner">
        <StoreHero slides={premium.heroSlides} brand={brand} verified={profile.verified} pill={premium.heroPill} pillUrl={premium.heroPillUrl} handle={handle} coverHeight={premium.coverHeight} seconds={premium.heroSeconds} videoOn={usesHeroVideo(premium)} videos={premium.heroVideos} posX={premium.heroPosX} posY={premium.heroPosY} />
        {!isHidden("premium:promo") ? <StorePromo premium={premium} brand={brand} handle={handle} /> : null}
        {!isHidden("premium:feature") && (premium.featureTitle || premium.featureImageUrl) ? <StoreFeature premium={premium} handle={handle} /> : null}
        {products.length ? (
          <section className="store-grid" aria-label="Produtos">
            {products.map((block) => (
              <StoreProduct key={block.id} block={block} handle={handle} />
            ))}
          </section>
        ) : null}
        {!isHidden("premium:size") && (premium.sizes.length > 0 || premium.sizeTitle) ? <StoreSize premium={premium} whatsapp={whatsapp} handle={handle} /> : null}
        {extra}
        <footer className="store-footer" data-edit="premium:nav">
          <PremiumSocials doc={doc} handle={handle} />
          {!footerHidden(doc, plan) ? <span className="store-footer-brand">{brand}</span> : null}
          {!isHidden("premium:nav") && premium.navLinks.length ? (
            <nav className="store-nav">
              {premium.navLinks.map((item, index) =>
                item.label ? (
                  <a key={index} href={linkHref(item.url) ?? "#"} target="_blank" rel="noopener noreferrer">
                    {item.label}
                  </a>
                ) : null,
              )}
            </nav>
          ) : null}
          {!footerHidden(doc, plan) ? <small>© {footerOwner(plan, profile.name, handle)} · {year}</small> : null}
        </footer>
      </div>
    </div>
  );
}

function StoreHero({
  slides,
  brand,
  verified,
  pill,
  pillUrl,
  handle,
  coverHeight,
  seconds,
  videoOn,
  videos,
  posX,
  posY,
}: {
  slides: HeroSlide[];
  brand: string;
  verified: boolean;
  pill: string;
  pillUrl: string;
  handle?: string;
  coverHeight: number;
  seconds: number;
  videoOn: boolean;
  videos: string[];
  posX: number;
  posY: number;
}) {
  const [index, setIndex] = useState(0);
  const count = slides.length;
  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(() => setIndex((value) => (value + 1) % count), Math.max(1, seconds) * 1000);
    return () => clearInterval(timer);
  }, [count, seconds]);
  if (videoOn) {
    return (
      <section className="store-hero" data-edit="premium:hero" style={coverStyle(coverHeight)}>
        <HeroVideo videos={videos} seconds={seconds} posX={posX} posY={posY} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.7), rgba(0,0,0,.05))" }} />
        <div className="absolute inset-x-0 bottom-0 p-5 text-left text-white">
          <p className="text-2xl font-bold leading-tight">{brand}</p>
        </div>
      </section>
    );
  }
  if (!count) return null;
  const active = Math.min(index, count - 1);
  return (
    <section className="store-hero" data-edit="premium:hero" style={coverStyle(coverHeight)}>
      <div className="store-hero-track" style={{ transform: `translateX(-${active * 100}%)` }}>
        {slides.map((slide, slideIndex) => (
          <StoreSlide key={slideIndex} slide={slide} brand={brand} verified={verified} pill={pill} pillUrl={pillUrl} handle={handle} />
        ))}
      </div>
      {count > 1 ? (
        <div className="store-hero-bars" aria-hidden>
          {slides.map((_, barIndex) => (
            <button key={barIndex} type="button" className={barIndex === active ? "on" : ""} onClick={() => setIndex(barIndex)} aria-label={`Ver destaque ${barIndex + 1}`}>
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function StoreSlide({
  slide,
  brand,
  verified,
  pill,
  pillUrl,
  handle,
}: {
  slide: HeroSlide;
  brand: string;
  verified: boolean;
  pill: string;
  pillUrl: string;
  handle?: string;
}) {
  const href = linkHref(slide.url);
  const image = imageSrc(slide.imageUrl);
  const pillHref = linkHref(pillUrl) ?? href;
  const lines = (slide.headline || "").split("\n").filter(Boolean);
  const go = () => href && track(handle, { kind: "block_click", blockId: "hero", target: href });
  return (
    <div className="store-slide">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={slide.headline || slide.productName || brand} className="store-slide-img" loading="lazy" />
      ) : (
        <div className="store-slide-img store-slide-placeholder" />
      )}
      <div className="store-slide-shade" />
      <div className="store-slide-top">
        <span className="store-brandpill">
          {brand}
          {verified ? <VerifiedCheck className="ml-1 inline h-[0.85em] w-[0.85em] align-middle" /> : null}
        </span>
        {pill ? (
          <a className="store-toppill" href={pillHref ?? "#"} target="_blank" rel="noopener noreferrer">
            {pill} <span aria-hidden>›</span>
          </a>
        ) : null}
      </div>
      <div className="store-slide-bottom">
        {lines.length ? (
          <h2 className="store-slide-head">
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>{line}</span>
            ))}
          </h2>
        ) : null}
        {slide.productName || slide.price ? (
          <a className="store-slide-product" href={href ?? "#"} target="_blank" rel="noopener noreferrer" onClick={go}>
            {slide.productLabel ? <span className="store-prod-label">{slide.productLabel}</span> : null}
            <span className="store-prod-name">{slide.productName}</span>
            {slide.priceFrom ? <s className="store-prod-from">{slide.priceFrom}</s> : null}
            {slide.price ? <span className="store-prod-price">{slide.price}</span> : null}
            <span className="store-prod-arrow" aria-hidden>›</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}

function StorePromo({ premium, brand, handle }: { premium: PremiumFields; brand: string; handle?: string }) {
  const href = linkHref(premium.promoUrl);
  const code = (premium.promoCode || "").trim();
  const match = (premium.promoDiscount || "").match(/^(\S+)\s*(.*)$/);
  const bigPart = match ? match[1] : premium.promoDiscount;
  const smallPart = match ? match[2] : "";
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  // No code: the button is a plain link to promoUrl (old behaviour).
  const activate = () => {
    track(handle, { kind: "block_click", blockId: "promo", target: code ? `cupom:${code}` : href ?? "promo" });
    setRevealed(true);
    try {
      navigator.clipboard?.writeText(code).then(
        () => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        },
        () => {},
      );
    } catch {
      /* clipboard may be blocked; the code still shows for manual copy */
    }
  };
  return (
    <section className="store-promo" data-edit="premium:promo">
      <div className="store-promo-top">
        <div>
          {premium.promoBadge ? <span className="store-promo-badge">{premium.promoBadge}</span> : null}
          <p className="store-promo-discount">
            <strong>{bigPart}</strong>
            {smallPart ? <span>{smallPart}</span> : null}
          </p>
          {premium.promoNote ? <p className="store-promo-note">{premium.promoNote}</p> : null}
        </div>
        <div className="store-promo-right">
          <span className="store-promo-brand">{brand}</span>
          {code ? (
            <button type="button" className="store-promo-btn" onClick={activate}>
              {copied ? "Copiado!" : revealed ? "Copiar" : premium.promoButton || "ATIVAR"} <span aria-hidden>{copied ? "✓" : "→"}</span>
            </button>
          ) : (
            <a className="store-promo-btn" href={href ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => href && track(handle, { kind: "block_click", blockId: "promo", target: href })}>
              {premium.promoButton || "ATIVAR"} <span aria-hidden>→</span>
            </a>
          )}
        </div>
      </div>
      {code && revealed ? (
        <button type="button" className="store-coupon" onClick={activate} aria-label={`Copiar cupom ${code}`}>
          <span className="store-coupon-code">{code}</span>
          <span className="store-coupon-hint">{copied ? "✓ copiado" : "toque para copiar"}</span>
        </button>
      ) : null}
      {premium.benefits.length ? (
        <>
          <div className="store-promo-cut" aria-hidden />
          <div className="store-promo-benefits">
            {premium.benefits.map((benefit, index) => (
              <span key={index}>
                {benefitIcon(benefit)}
                <em>{benefit}</em>
              </span>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}

// A small line icon for a benefit, chosen by keyword (frete → truck,
// troca → arrows, pix/%/+ → plus), with a tag as the fallback.
function benefitIcon(label: string) {
  const text = label.toLowerCase();
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "store-benefit-icon" };
  if (text.includes("frete") || text.includes("entreg") || text.includes("envio")) {
    return (
      <svg {...common} aria-hidden>
        <path d="M3 6h11v9H3z" />
        <path d="M14 9h4l3 3v3h-7" />
        <circle cx="7" cy="18" r="1.7" />
        <circle cx="17.5" cy="18" r="1.7" />
      </svg>
    );
  }
  if (text.includes("troca") || text.includes("devolu") || text.includes("reembol")) {
    return (
      <svg {...common} aria-hidden>
        <path d="M4 9a8 8 0 0 1 13-3l2 2" />
        <path d="M20 15a8 8 0 0 1-13 3l-2-2" />
        <path d="M19 4v4h-4" />
        <path d="M5 20v-4h4" />
      </svg>
    );
  }
  if (text.includes("pix") || text.includes("%") || text.includes("+") || text.includes("desconto") || text.includes("cashback")) {
    return (
      <svg {...common} aria-hidden>
        <path d="M12 5v14M5 12h14" />
      </svg>
    );
  }
  return (
    <svg {...common} aria-hidden>
      <path d="M4 12l8-8 8 8-8 8z" />
    </svg>
  );
}

function StoreFeature({ premium, handle }: { premium: PremiumFields; handle?: string }) {
  const image = imageSrc(premium.featureImageUrl);
  const href = linkHref(premium.featureUrl);
  const go = () => href && track(handle, { kind: "block_click", blockId: "feature", target: href });
  return (
    <a className="store-feature" data-edit="premium:feature" href={href ?? "#"} target="_blank" rel="noopener noreferrer" onClick={go}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={premium.featureTitle} className="store-feature-img" loading="lazy" />
      ) : null}
      <div className="store-feature-body">
        {premium.featureLabel ? <span className="store-feature-label">{premium.featureLabel}</span> : null}
        {premium.featureTitle ? <h3>{premium.featureTitle}</h3> : null}
        {premium.featureTags.length ? (
          <div className="store-tags">
            {premium.featureTags.map((tag, index) => (
              <span key={index}>{tag}</span>
            ))}
          </div>
        ) : null}
        {premium.featureColors.length ? (
          <div className="store-swatches">
            {premium.featureColors.map((colorValue, index) => (
              <span key={index} style={{ background: colorValue }} />
            ))}
          </div>
        ) : null}
        <span className="store-feature-cta">Ver tudo <span aria-hidden>›</span></span>
      </div>
    </a>
  );
}

function StoreProduct({ block, handle }: { block: ProductBlock; handle?: string }) {
  const image = imageSrc(block.imageUrl);
  const href = linkHref(block.url);
  const tags = block.label
    ? block.label
        .split(/[·,|]/)
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];
  return (
    <article className="store-card">
      {image ? (
        <BlockLink block={block} handle={handle} href={href} className="store-card-image">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={block.title} loading="lazy" />
        </BlockLink>
      ) : null}
      <div className="store-card-body">
        <h3>{block.title}</h3>
        {tags.length ? (
          <div className="store-tags">
            {tags.map((tag, index) => (
              <span key={index}>{tag}</span>
            ))}
          </div>
        ) : null}
        <BlockLink block={block} handle={handle} href={href} className="store-card-cta">
          {block.buttonText || "Comprar"} <span aria-hidden>›</span>
        </BlockLink>
      </div>
    </article>
  );
}

// The sizes show on their own; the WhatsApp button only when the page has a
// real number to ask about it.
function StoreSize({ premium, whatsapp, handle }: { premium: PremiumFields; whatsapp: string | null; handle?: string }) {
  const image = imageSrc(premium.sizeImageUrl);
  return (
    <section className="store-size" data-edit="premium:size">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="store-size-img" loading="lazy" />
      ) : null}
      <div className="store-size-body">
        <p>{premium.sizeTitle}</p>
        {premium.sizes.length ? (
          <div className="store-sizes">
            {premium.sizes.map((size, index) => (
              <span key={index} className={size === premium.sizeActive ? "on" : ""}>
                {size}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {whatsapp ? (
        <a
          className="store-size-wa"
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Falar no WhatsApp"
          onClick={() => track(handle, { kind: "social_click", target: "whatsapp" })}
        >
          <SocialIcon platform="whatsapp" />
        </a>
      ) : null}
    </section>
  );
}

/* ---------- Lookbook (editorial fashion drop) ---------- */
function Lookbook({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const slide = premium.heroSlides[0];
  const heroImg = imageSrc(slide?.imageUrl || profile.coverUrl);
  const headline = (slide?.headline || premium.heading || "").split("\n").filter(Boolean);
  const heroHref = linkHref(slide?.url);
  const siteHref = linkHref(premium.siteUrl);
  const products = visible(doc, "product");
  const feature = imageSrc(premium.featureImageUrl);
  const featureHref = linkHref(premium.featureUrl);
  const whatsapp = whatsappHref(profile.floatingWhatsapp, "");
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  return (
    <div
      className="vita-premium premium-lookbook"
      style={{ "--look-bg": theme.background, "--look-text": theme.text, "--look-accent": theme.accent } as React.CSSProperties}
    >
      <header className="look-hero" style={coverStyle(premium.coverHeight)}>
        {usesHeroVideo(premium) ? (
          <HeroVideo videos={premium.heroVideos} seconds={premium.heroSeconds} posX={premium.heroPosX} posY={premium.heroPosY} className="look-hero-img object-cover" />
        ) : heroImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="look-hero-img" src={heroImg} alt={headline.join(" ") || brand} style={heroImgStyle(premium)} />
        ) : (
          <div className="look-hero-img look-hero-placeholder" />
        )}
        <div className="look-hero-shade" />
        <div className="look-hero-top">
          <span className="look-brand">
            {brand}
            {profile.verified ? <VerifiedCheck className="ml-1 inline h-[0.8em] w-[0.8em] align-middle" /> : null}
          </span>
          {premium.heroPill ? (
            <a className="look-top-pill" href={linkHref(premium.heroPillUrl) ?? heroHref ?? "#"} target="_blank" rel="noopener noreferrer">
              {premium.heroPill} <span aria-hidden>›</span>
            </a>
          ) : null}
        </div>
        <div className="look-hero-bottom">
          {headline.length ? (
            <h1 className="look-headline">
              {headline.map((line, index) => (
                <span key={index}>{line}</span>
              ))}
            </h1>
          ) : null}
          <div className="look-hero-row">
            {slide?.productName || slide?.price ? (
              <a className="look-hero-chip" href={heroHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => heroHref && track(handle, { kind: "block_click", blockId: "hero", target: heroHref })}>
                {slide?.productName ? <span className="look-chip-name">{slide.productName}</span> : null}
                {slide?.priceFrom ? <s className="look-chip-from">{slide.priceFrom}</s> : null}
                {slide?.price ? <span className="look-chip-price">{slide.price}</span> : null}
              </a>
            ) : null}
            {siteHref ? (
              <a className="look-hero-cta" href={siteHref} target="_blank" rel="noopener noreferrer" onClick={() => track(handle, { kind: "social_click", target: "website" })}>
                {premium.siteLabel || "Ver coleção"} <span aria-hidden>→</span>
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <div className="look-body">
        {!isHidden("premium:nav") && premium.navLinks.length ? (
          <nav className="look-chips" aria-label="Categorias">
            {premium.navLinks.map((item, index) =>
              item.label ? (
                <a key={index} href={linkHref(item.url) ?? "#"} target="_blank" rel="noopener noreferrer">
                  {item.label}
                </a>
              ) : null,
            )}
          </nav>
        ) : null}

        {products.length ? (
          <section className="look-rail-wrap" aria-label="Produtos">
            {premium.featureLabel ? <h2 className="look-rail-title">{premium.featureTitle || "Mais desejados"}</h2> : null}
            <div className="look-rail">
              {products.map((block) => {
                const image = imageSrc(block.imageUrl);
                const href = linkHref(block.url);
                return (
                  <article key={block.id} className="look-product">
                    {image ? (
                      <BlockLink block={block} handle={handle} href={href} className="look-product-img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image} alt={block.title} loading="lazy" />
                      </BlockLink>
                    ) : null}
                    <div className="look-product-body">
                      <h3>{block.title}</h3>
                      {block.price ? <span className="look-product-price">{block.price}</span> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {!isHidden("premium:promo") ? <LookPromo premium={premium} handle={handle} /> : null}

        {!isHidden("premium:feature") && (feature || premium.featureTitle) ? (
          <a className="look-feature" href={featureHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => featureHref && track(handle, { kind: "block_click", blockId: "feature", target: featureHref })}>
            {feature ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="look-feature-img" src={feature} alt={premium.featureTitle} loading="lazy" />
            ) : null}
            <div className="look-feature-shade" />
            <div className="look-feature-copy">
              {premium.featureLabel ? <small>{premium.featureLabel}</small> : null}
              {premium.featureTitle ? <strong>{premium.featureTitle}</strong> : null}
              <span className="look-feature-cta">Ver tudo <span aria-hidden>→</span></span>
            </div>
          </a>
        ) : null}

        {extra}
        <footer className="look-footer">
          <PremiumSocials doc={doc} handle={handle} />
          {!footerHidden(doc, plan) ? <span className="look-footer-brand">{brand}</span> : null}
          {!footerHidden(doc, plan) ? <small>© {footerOwner(plan, profile.name, handle)} · {year}</small> : null}
        </footer>
      </div>

      {whatsapp ? (
        <a className="look-wa" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp" onClick={() => track(handle, { kind: "social_click", target: "whatsapp" })}>
          <SocialIcon platform="whatsapp" />
        </a>
      ) : null}
    </div>
  );
}

function LookPromo({ premium, handle, hideBenefits }: { premium: PremiumFields; handle?: string; hideBenefits?: boolean }) {
  const href = linkHref(premium.promoUrl);
  const code = (premium.promoCode || "").trim();
  const match = (premium.promoDiscount || "").match(/^(\S+)\s*(.*)$/);
  const bigPart = match ? match[1] : premium.promoDiscount;
  const smallPart = match ? match[2] : "";
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!premium.promoDiscount && !code) return null;
  const activate = () => {
    track(handle, { kind: "block_click", blockId: "promo", target: code ? `cupom:${code}` : href ?? "promo" });
    setRevealed(true);
    try {
      navigator.clipboard?.writeText(code).then(
        () => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        },
        () => {},
      );
    } catch {
      /* clipboard may be blocked; code still shows for manual copy */
    }
  };
  return (
    <section className="look-promo">
      <div className="look-promo-main">
        {premium.promoBadge ? <span className="look-promo-badge">{premium.promoBadge}</span> : null}
        <p className="look-promo-discount">
          <strong>{bigPart}</strong>
          {smallPart ? <span>{smallPart}</span> : null}
        </p>
        {premium.promoNote ? <p className="look-promo-note">{premium.promoNote}</p> : null}
        {code ? (
          <button type="button" className="look-promo-btn" onClick={activate}>
            {copied ? "Cupom copiado ✓" : revealed ? `Copiar ${code}` : premium.promoButton || "Pegar cupom"}
          </button>
        ) : href ? (
          <a className="look-promo-btn" href={href} target="_blank" rel="noopener noreferrer" onClick={() => track(handle, { kind: "block_click", blockId: "promo", target: href })}>
            {premium.promoButton || "Ver ofertas"}
          </a>
        ) : null}
        {code && revealed ? (
          <button type="button" className="store-coupon" onClick={activate} aria-label={`Copiar cupom ${code}`}>
            <span className="store-coupon-code">{code}</span>
            <span className="store-coupon-hint">{copied ? "✓ copiado" : "toque para copiar"}</span>
          </button>
        ) : null}
      </div>
      {!hideBenefits && premium.benefits.length ? (
        <div className="look-promo-benefits">
          {premium.benefits.map((benefit, index) => (
            <span key={index}>{benefit}</span>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/* ---------- Mosaic (magazine / marketplace grid) ---------- */
function Mosaic({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const headline = (premium.heading || "").split("\n").filter(Boolean);
  const products = visible(doc, "product");
  const whatsapp = whatsappHref(profile.floatingWhatsapp, "");
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  return (
    <div
      className="vita-premium premium-mosaic"
      style={{ "--mosaic-bg": theme.background, "--mosaic-text": theme.text, "--mosaic-accent": theme.accent, "--look-accent": theme.accent } as React.CSSProperties}
    >
      <div className="mosaic-inner">
        <header className="mosaic-head">
          <div className="mosaic-head-top">
            <span className="mosaic-brand">
              {brand}
              {profile.verified ? <VerifiedCheck className="ml-1 inline h-[0.8em] w-[0.8em] align-middle" /> : null}
            </span>
            {premium.heroPill ? (
              <a className="mosaic-pill" href={linkHref(premium.heroPillUrl) ?? "#"} target="_blank" rel="noopener noreferrer">
                {premium.heroPill} <span aria-hidden>›</span>
              </a>
            ) : null}
          </div>
          {headline.length ? (
            <h1 className="mosaic-title">
              {headline.map((line, index) => (
                <span key={index}>{line}</span>
              ))}
            </h1>
          ) : null}
          {profile.bio ? <p className="mosaic-bio">{profile.bio}</p> : null}
        </header>
        {products.length ? (
          <section className="mosaic-grid" aria-label="Ofertas">
            {products.map((block, index) => {
              const image = imageSrc(block.imageUrl);
              const href = linkHref(block.url);
              const shape = index % 6 === 0 ? "mosaic-tall" : index % 6 === 3 ? "mosaic-wide" : "";
              return (
                <BlockLink key={block.id} block={block} handle={handle} href={href} className={`mosaic-tile ${shape}`}>
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt={block.title} loading="lazy" />
                  ) : (
                    <span className="mosaic-tile-ph" />
                  )}
                  <span className="mosaic-tile-shade" />
                  <span className="mosaic-tile-copy">
                    {block.label ? <small>{block.label}</small> : null}
                    <strong>{block.title}</strong>
                    {block.price ? <span className="mosaic-tile-price">{block.price}</span> : null}
                  </span>
                </BlockLink>
              );
            })}
          </section>
        ) : null}
        {!isHidden("premium:promo") ? <LookPromo premium={premium} handle={handle} /> : null}
        {extra}
        <footer className="mosaic-footer">
          <PremiumSocials doc={doc} handle={handle} />
          {!footerHidden(doc, plan) ? <span className="mosaic-footer-brand">{brand}</span> : null}
          {!isHidden("premium:nav") && premium.navLinks.length ? (
            <nav className="mosaic-nav">
              {premium.navLinks.map((item, index) => (item.label ? <a key={index} href={linkHref(item.url) ?? "#"} target="_blank" rel="noopener noreferrer">{item.label}</a> : null))}
            </nav>
          ) : null}
          {!footerHidden(doc, plan) ? <small>© {footerOwner(plan, profile.name, handle)} · {year}</small> : null}
        </footer>
      </div>
      {whatsapp ? (
        <a className="look-wa" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp" onClick={() => track(handle, { kind: "social_click", target: "whatsapp" })}>
          <SocialIcon platform="whatsapp" />
        </a>
      ) : null}
    </div>
  );
}

/* ---------- Dropz (single-product drop) ---------- */
function Dropz({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const slide = premium.heroSlides[0];
  const heroImg = imageSrc(slide?.imageUrl || premium.featureImageUrl || profile.coverUrl);
  const title = slide?.headline || premium.featureTitle || "";
  const label = slide?.productLabel || premium.featureLabel;
  const buyHref = linkHref(slide?.url || premium.siteUrl || premium.promoUrl);
  const products = visible(doc, "product");
  const whatsapp = whatsappHref(profile.floatingWhatsapp, "");
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  return (
    <div
      className="vita-premium premium-dropz"
      style={{ "--dropz-bg": theme.background, "--dropz-text": theme.text, "--dropz-accent": theme.accent, "--look-accent": theme.accent } as React.CSSProperties}
    >
      <div className="dropz-inner">
        <header className="dropz-top">
          <span className="dropz-brand">
            {brand}
            {profile.verified ? <VerifiedCheck className="ml-1 inline h-[0.8em] w-[0.8em] align-middle" /> : null}
          </span>
          {premium.heroPill ? <span className="dropz-chip">{premium.heroPill}</span> : null}
        </header>
        <section className="dropz-hero" style={coverStyle(premium.coverHeight)}>
          {usesHeroVideo(premium) ? (
            <HeroVideo videos={premium.heroVideos} seconds={premium.heroSeconds} posX={premium.heroPosX} posY={premium.heroPosY} className="dropz-hero-img object-cover" />
          ) : heroImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="dropz-hero-img" src={heroImg} alt={title || brand} style={heroImgStyle(premium)} />
          ) : (
            <div className="dropz-hero-img dropz-hero-ph" />
          )}
        </section>
        <section className="dropz-info">
          {label ? <span className="dropz-label">{label}</span> : null}
          {title ? <h1 className="dropz-title">{title}</h1> : null}
          <div className="dropz-price">
            {slide?.priceFrom ? <s>{slide.priceFrom}</s> : null}
            {slide?.price ? <strong>{slide.price}</strong> : null}
          </div>
          {premium.sizes.length ? (
            <div className="dropz-sizes">
              <span className="dropz-sizes-label">Tamanho</span>
              <div className="dropz-sizes-row">
                {premium.sizes.map((size, index) => (
                  <span key={index} className={size === premium.sizeActive ? "on" : ""}>
                    {size}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {buyHref ? (
            <a className="dropz-buy" href={buyHref} target="_blank" rel="noopener noreferrer" onClick={() => track(handle, { kind: "block_click", blockId: "buy", target: buyHref })}>
              {premium.promoButton || "Comprar agora"} <span aria-hidden>→</span>
            </a>
          ) : null}
          {premium.benefits.length ? (
            <div className="dropz-benefits">
              {premium.benefits.map((benefit, index) => (
                <span key={index}>{benefit}</span>
              ))}
            </div>
          ) : null}
        </section>
        {!isHidden("premium:promo") && (premium.promoCode || (premium.promoDiscount && premium.promoBadge)) ? <LookPromo premium={premium} handle={handle} hideBenefits /> : null}
        {products.length ? (
          <section className="dropz-more">
            <h2>Você também vai gostar</h2>
            <div className="dropz-rail">
              {products.map((block) => {
                const image = imageSrc(block.imageUrl);
                const href = linkHref(block.url);
                return (
                  <article key={block.id} className="dropz-card">
                    {image ? (
                      <BlockLink block={block} handle={handle} href={href} className="dropz-card-img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image} alt={block.title} loading="lazy" />
                      </BlockLink>
                    ) : null}
                    <div className="dropz-card-body">
                      <h3>{block.title}</h3>
                      {block.price ? <span>{block.price}</span> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}
        {extra}
        <footer className="dropz-footer">
          <PremiumSocials doc={doc} handle={handle} />
          {!footerHidden(doc, plan) ? <span className="dropz-footer-brand">{brand}</span> : null}
          {!isHidden("premium:nav") && premium.navLinks.length ? (
            <nav className="dropz-nav">
              {premium.navLinks.map((item, index) => (item.label ? <a key={index} href={linkHref(item.url) ?? "#"} target="_blank" rel="noopener noreferrer">{item.label}</a> : null))}
            </nav>
          ) : null}
          {!footerHidden(doc, plan) ? <small>© {footerOwner(plan, profile.name, handle)} · {year}</small> : null}
        </footer>
      </div>
      {whatsapp ? (
        <a className="look-wa" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp" onClick={() => track(handle, { kind: "social_click", target: "whatsapp" })}>
          <SocialIcon platform="whatsapp" />
        </a>
      ) : null}
    </div>
  );
}

/* ---------- Promo (Black Friday banner) ---------- */
function Promo({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const slide = premium.heroSlides[0];
  const photo = imageSrc(slide?.imageUrl || profile.coverUrl);
  const headline = (slide?.headline || premium.heading || "BLACK FRIDAY").split("\n").filter(Boolean);
  const eyebrow = premium.promoBadge;
  const ctaHref = linkHref(slide?.url || premium.promoUrl || premium.siteUrl);
  const badges = premium.featureTags.slice(0, 2);
  const offers = visible(doc, "link");
  const socials = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);
  const whatsapp = whatsappHref(profile.floatingWhatsapp, "");
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  return (
    <div
      className="vita-premium premium-promo"
      style={{ "--promo-bg": theme.background, "--promo-text": theme.text, "--promo-accent": theme.accent } as React.CSSProperties}
    >
      <div className="promo-inner">
        {(premium.navLinks.length || brand) ? (
          <nav className="promo-nav">
            <span className="promo-logo">{brand}</span>
            {!isHidden("premium:nav") && premium.navLinks.length ? (
              <div className="promo-nav-links">
                {premium.navLinks.map((item, index) => (item.label ? <a key={index} href={linkHref(item.url) ?? "#"} target="_blank" rel="noopener noreferrer">{item.label}</a> : null))}
              </div>
            ) : null}
          </nav>
        ) : null}

        <section className="promo-hero">
          <span className="promo-confetti" aria-hidden>
            {Array.from({ length: 14 }).map((_, index) => (
              <span key={index} />
            ))}
          </span>
          <div className="promo-hero-text">
            {eyebrow ? <span className="promo-eyebrow">{eyebrow}</span> : null}
            <h1 className="promo-title">
              {headline.map((line, index) => (
                <span key={index}>{line}</span>
              ))}
            </h1>
            {profile.bio ? <p className="promo-lead">{profile.bio}</p> : null}
            {ctaHref || premium.promoButton ? (
              <a className="promo-cta" href={ctaHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => ctaHref && track(handle, { kind: "block_click", blockId: "cta", target: ctaHref })}>
                {premium.promoButton || "COMPRAR AGORA"}
              </a>
            ) : null}
          </div>
          <div className="promo-hero-photo" style={coverStyle(premium.coverHeight)}>
            {usesHeroVideo(premium) ? (
              <HeroVideo videos={premium.heroVideos} seconds={premium.heroSeconds} posX={premium.heroPosX} posY={premium.heroPosY} className="h-full w-full object-cover" />
            ) : photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={brand} style={heroImgStyle(premium)} />
            ) : (
              <span className="promo-photo-ph" />
            )}
            {badges.length ? (
              <div className="promo-badges">
                {badges.map((badge, index) => (
                  <span key={index} className="promo-badge">
                    <small>ATÉ</small>
                    <strong>{badge}</strong>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {offers.length ? (
          <section className="promo-offers">
            {offers.map((block: LinkBlock) => (
              <PremiumLink key={block.id} block={block} handle={handle}>
                <BlockLink block={block} handle={handle} href={linkHref(block.url)} className="promo-offer">
                  {block.label ? <small>{block.label}</small> : null}
                  <strong>{block.title}</strong>
                  {block.buttonText ? <span className="promo-offer-cta">{block.buttonText} →</span> : null}
                </BlockLink>
              </PremiumLink>
            ))}
          </section>
        ) : null}

        {socials.length ? (
          <nav className="promo-socials" aria-label="Redes sociais">
            {socials.map(({ social, href }) => (
              <a key={`${social.platform}-${href}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[social.platform]} onClick={() => track(handle, { kind: "social_click", target: social.platform })}>
                <SocialIcon platform={social.platform} />
              </a>
            ))}
          </nav>
        ) : null}

        {extra}
        <footer className="promo-footer">
          {!footerHidden(doc, plan) ? <span className="promo-footer-brand">{brand}</span> : null}
          {!footerHidden(doc, plan) ? <small>© {footerOwner(plan, profile.name, handle)} · {year}</small> : null}
        </footer>
      </div>
      {whatsapp ? (
        <a className="look-wa" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp" onClick={() => track(handle, { kind: "social_click", target: "whatsapp" })}>
          <SocialIcon platform="whatsapp" />
        </a>
      ) : null}
    </div>
  );
}

/* ---------- Menu (restaurant / cardápio) ---------- */
function Menu({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const slide = premium.heroSlides[0];
  const heroImg = imageSrc(slide?.imageUrl || profile.coverUrl);
  const logo = imageSrc(profile.logo);
  const ribbon = slide?.productLabel || premium.promoBadge;
  const headline = (slide?.headline || premium.heading || "").split("\n").filter(Boolean);
  const dishes = visible(doc, "product");
  const ctaHref = linkHref(premium.promoUrl || premium.siteUrl || slide?.url);
  const whatsapp = whatsappHref(profile.floatingWhatsapp, "");
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  const socials = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);
  return (
    <div
      className="vita-premium premium-menu"
      style={{ "--menu-bg": theme.background, "--menu-text": theme.text, "--menu-accent": theme.accent } as React.CSSProperties}
    >
      {!isHidden("premium:hero") ? (
      <header className="menu-hero" style={coverStyle(premium.coverHeight)}>
        {usesHeroVideo(premium) ? (
          <HeroVideo videos={premium.heroVideos} seconds={premium.heroSeconds} posX={premium.heroPosX} posY={premium.heroPosY} className="menu-hero-img object-cover" />
        ) : heroImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="menu-hero-img" src={heroImg} alt={brand} style={heroImgStyle(premium)} />
        ) : (
          <div className="menu-hero-img menu-hero-ph" />
        )}
        <div className="menu-hero-shade" />
        {ribbon ? <span className="menu-ribbon">{ribbon}</span> : null}
        <div className="menu-hero-center">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="menu-logo" src={logo} alt={brand} />
          ) : null}
          <h1 className="menu-brand">
            {brand}
            {profile.verified ? <VerifiedCheck className="ml-1.5 inline h-[0.75em] w-[0.75em] align-middle" /> : null}
          </h1>
          {headline.length ? <p className="menu-tagline">{headline.join(" ")}</p> : null}
        </div>
      </header>
      ) : null}

      <div className="menu-inner">
        {profile.bio ? <p className="menu-intro">{profile.bio}</p> : null}
        {dishes.length ? (
          <section className="menu-list" aria-label="Cardápio">
            <h2 className="menu-section">Cardápio</h2>
            {dishes.map((block) => (
              <MenuItem key={block.id} block={block} handle={handle} />
            ))}
          </section>
        ) : null}
        {!isHidden("premium:promo") && (ctaHref || premium.promoButton) ? (
          <a className="menu-cta" href={ctaHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => ctaHref && track(handle, { kind: "block_click", blockId: "cta", target: ctaHref })}>
            {premium.promoButton || "Reservar mesa"}
          </a>
        ) : null}
        {socials.length ? (
          <nav className="menu-socials" aria-label="Redes sociais">
            {socials.map(({ social, href }) => (
              <a key={`${social.platform}-${href}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[social.platform]} onClick={() => track(handle, { kind: "social_click", target: social.platform })}>
                <SocialIcon platform={social.platform} />
              </a>
            ))}
          </nav>
        ) : null}
        {extra}
        <footer className="menu-footer">
          {!footerHidden(doc, plan) ? <span className="menu-footer-brand">{brand}</span> : null}
          {!isHidden("premium:nav") && premium.navLinks.length ? (
            <nav className="menu-nav">
              {premium.navLinks.map((item, index) => (item.label ? <a key={index} href={linkHref(item.url) ?? "#"} target="_blank" rel="noopener noreferrer">{item.label}</a> : null))}
            </nav>
          ) : null}
          {!footerHidden(doc, plan) ? <small>© {footerOwner(plan, profile.name, handle)} · {year}</small> : null}
        </footer>
      </div>
      {whatsapp ? (
        <a className="look-wa" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp" onClick={() => track(handle, { kind: "social_click", target: "whatsapp" })}>
          <SocialIcon platform="whatsapp" />
        </a>
      ) : null}
    </div>
  );
}

function MenuItem({ block, handle }: { block: ProductBlock; handle?: string }) {
  const image = imageSrc(block.imageUrl);
  const href = linkHref(block.url);
  return (
    <article className="menu-item">
      {image ? (
        <div className="menu-item-photo">
          {block.label ? <span className="menu-item-tag">{block.label}</span> : null}
          <BlockLink block={block} handle={handle} href={href} className="menu-item-photo-link">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={block.title} loading="lazy" />
          </BlockLink>
        </div>
      ) : null}
      <div className="menu-item-body">
        <div className="menu-item-head">
          <h3>{block.title}</h3>
          {block.price ? <span className="menu-item-price">{block.price}</span> : null}
        </div>
        {block.description ? <p>{block.description}</p> : null}
        {href && block.buttonText ? (
          <BlockLink block={block} handle={handle} href={href} className="menu-item-cta">
            {block.buttonText} <span aria-hidden>→</span>
          </BlockLink>
        ) : null}
      </div>
    </article>
  );
}

/* ---------- Bistro (full restaurant landing) ---------- */
function bistroNavIcon(label: string) {
  const t = label.toLowerCase();
  const c = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "bistro-link-icon" };
  if (t.includes("reserv") || t.includes("mesa") || t.includes("agend")) {
    return <svg {...c} aria-hidden><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>;
  }
  if (t.includes("cheg") || t.includes("local") || t.includes("endere") || t.includes("mapa") || t.includes("onde") || t.includes("rota")) {
    return <svg {...c} aria-hidden><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  }
  if (t.includes("whats") || t.includes("fala") || t.includes("contato")) {
    return <svg {...c} aria-hidden><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5z" /></svg>;
  }
  // cardápio / menu / default
  return <svg {...c} aria-hidden><path d="M4 3v18M8 3v6a2 2 0 0 1-4 0M18 3c-1.5 0-3 1.8-3 5s1.5 4 3 4m0 0v9" /></svg>;
}

// A cover that crossfades through several images on a timer (auto carousel).
function RotatingHeroImages({ images, seconds, alt }: { images: string[]; seconds: number; alt: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length <= 1) return;
    const ms = Math.max(1, seconds) * 1000;
    const t = setInterval(() => setI((v) => (v + 1) % images.length), ms);
    return () => clearInterval(t);
  }, [images.length, seconds]);
  if (images.length === 0) return <div className="bistro-hero-img bistro-ph" />;
  const active = Math.min(i, images.length - 1);
  return (
    <>
      {images.map((src, idx) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={idx}
          src={src}
          alt={idx === 0 ? alt : ""}
          className="bistro-hero-img"
          loading="lazy"
          style={{ opacity: idx === active ? 1 : 0, transition: "opacity 0.9s ease" }}
        />
      ))}
    </>
  );
}

function Bistro({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const slide = premium.heroSlides[0];
  const heroImages = premium.heroSlides.map((s) => imageSrc(s.imageUrl)).filter((x): x is string => !!x);
  const coverFallback = imageSrc(profile.coverUrl);
  if (heroImages.length === 0 && coverFallback) heroImages.push(coverFallback);
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  const logo = imageSrc(profile.logo);
  const ribbon = slide?.productLabel || premium.promoBadge;
  const tagline = slide?.headline || premium.heading;
  const dishes = visible(doc, "product");
  const orderHref = linkHref(premium.promoUrl || slide?.url);
  const moodImg = imageSrc(premium.featureImageUrl);
  const socials = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);

  const Signature = () => (
    <div className="bistro-logo">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="bistro-logo-img" src={logo} alt={brand} />
      ) : premium.hideName ? null : (
        <span className="bistro-logo-name">{brand}</span>
      )}
      {premium.credential ? (
        <span className="bistro-logo-sub">
          <i />
          {premium.credential}
          <i />
        </span>
      ) : null}
    </div>
  );

  return (
    <div
      className="vita-premium premium-bistro"
      style={{ "--bistro-wine": theme.background, "--bistro-cream": theme.text, "--bistro-gold": theme.accent } as React.CSSProperties}
    >
      {/* 1. Hero */}
      {!isHidden("premium:hero") ? (
        <header
          className="bistro-hero"
          data-edit="premium:hero"
          style={premium.coverHeight ? ({ aspectRatio: "auto", minHeight: 0, height: premium.coverHeight } as React.CSSProperties) : undefined}
        >
          {usesHeroVideo(premium) ? (
            <HeroVideo videos={premium.heroVideos} seconds={premium.heroSeconds} posX={premium.heroPosX} posY={premium.heroPosY} className="bistro-hero-img object-cover" />
          ) : (
            <RotatingHeroImages images={heroImages} seconds={premium.heroSeconds} alt={brand} />
          )}
          <div className="bistro-hero-shade" />
          {ribbon ? <span className="bistro-ribbon">{ribbon}</span> : null}
          <div className="bistro-hero-center">
            <Signature />
            {tagline ? <p className="bistro-hero-tagline">{tagline}</p> : null}
          </div>
        </header>
      ) : null}

      {/* 2. Order CTA (cream) */}
      {!isHidden("premium:feature") && (premium.featureLabel || premium.featureTitle || premium.promoButton) ? (
        <section className="bistro-band bistro-cream bistro-order" data-edit="premium:feature">
          {premium.featureLabel ? <span className="bistro-eyebrow bistro-eyebrow-wine">{premium.featureLabel}</span> : null}
          {premium.featureTitle ? <h2 className="bistro-heading bistro-heading-wine">{premium.featureTitle}</h2> : null}
          {orderHref || premium.promoButton ? (
            <a className="bistro-order-btn" href={orderHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => orderHref && track(handle, { kind: "block_click", blockId: "order", target: orderHref })}>
              {premium.promoButton || "Faça seu pedido"} <span aria-hidden>→</span>
            </a>
          ) : null}
        </section>
      ) : null}

      {/* 3. Dishes (wine) */}
      {dishes.length && !isHidden("premium:text") ? (
        <section className="bistro-band bistro-wine-bg bistro-dishes" data-edit="premium:text">
          {premium.sectionTitle ? <span className="bistro-eyebrow bistro-eyebrow-gold">{premium.sectionTitle}</span> : null}
          {premium.heading ? <h2 className="bistro-heading bistro-heading-cream">{premium.heading}</h2> : null}
          <div className="bistro-dish-list">
            {dishes.map((block) => {
              const image = imageSrc(block.imageUrl);
              const href = linkHref(block.url);
              return (
                <article key={block.id} className="bistro-dish">
                  <div className="bistro-dish-body">
                    {block.label ? <span className="bistro-dish-tag">{block.label}</span> : null}
                    <h3>{block.title}</h3>
                    {block.description ? <p>{block.description}</p> : null}
                    <div className="bistro-dish-foot">
                      {block.price ? <span className="bistro-dish-price">{block.price}</span> : null}
                      {href ? (
                        <BlockLink block={block} handle={handle} href={href} className="bistro-dish-cta">
                          {block.buttonText || "Pedir"} <span aria-hidden>→</span>
                        </BlockLink>
                      ) : null}
                    </div>
                  </div>
                  {image ? (
                    <BlockLink block={block} handle={handle} href={href} className="bistro-dish-photo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={image} alt={block.title} loading="lazy" />
                    </BlockLink>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* 4. Quick links (cream) */}
      {!isHidden("premium:nav") && (premium.quote || premium.navLinks.length) ? (
        <section className="bistro-band bistro-cream bistro-links-band" data-edit="premium:nav">
          {premium.quote ? <h2 className="bistro-heading bistro-heading-wine">{premium.quote}</h2> : null}
          {premium.navLinks.length ? (
            <nav className="bistro-links">
              {premium.navLinks.map((item, index) =>
                item.label ? (
                  <a key={index} href={linkHref(item.url) ?? "#"} target="_blank" rel="noopener noreferrer">
                    {bistroNavIcon(item.label)}
                    <span>{item.label}</span>
                    <span className="bistro-link-arrow" aria-hidden>→</span>
                  </a>
                ) : null,
              )}
            </nav>
          ) : null}
        </section>
      ) : null}

      {/* 5. Mood image */}
      {moodImg || premium.about ? (
        <section className="bistro-mood">
          {moodImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="bistro-mood-img" src={moodImg} alt="" loading="lazy" />
          ) : (
            <div className="bistro-mood-img bistro-ph" />
          )}
          <div className="bistro-mood-shade" />
          {premium.about ? <p className="bistro-mood-text">{premium.about}</p> : null}
        </section>
      ) : null}

      {/* 6. Footer (cream) */}
      {extra}
      <footer className="bistro-band bistro-cream bistro-foot">
        {!footerHidden(doc, plan) ? <Signature /> : null}
        {premium.promoNote ? <p className="bistro-foot-hours">{premium.promoNote}</p> : null}
        {socials.length ? (
          <nav className="bistro-socials" aria-label="Redes sociais">
            {socials.map(({ social, href }) => (
              <a key={`${social.platform}-${href}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[social.platform]} onClick={() => track(handle, { kind: "social_click", target: social.platform })}>
                <SocialIcon platform={social.platform} />
              </a>
            ))}
          </nav>
        ) : null}
      </footer>
    </div>
  );
}

/* ---------- Bar (bold nightlife restaurant) ---------- */
// Renders a heading, colouring a trailing period in the accent colour.
function barDot(text: string) {
  if (!text.endsWith(".")) return text;
  const body = text.slice(0, -1);
  const i = body.lastIndexOf(" ");
  const head = i === -1 ? "" : body.slice(0, i + 1);
  const tail = i === -1 ? body : body.slice(i + 1);
  // The last word and the accent period ride together as one inline-block, so
  // the dot can never wrap onto its own line.
  return (
    <>
      {head}
      <span className="bar-keep">
        {tail}
        <span className="bar-dot">.</span>
      </span>
    </>
  );
}

const BAR_PARTS = ["premium:hero", "premium:promo", "premium:nav", "premium:text", "premium:feature"];
function Bar({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const logo = imageSrc(profile.logo);
  const heroVideo = usesHeroVideo(premium);
  const heroSlides = premium.heroSlides.length ? premium.heroSlides : [{ imageUrl: profile.coverUrl, headline: "" }];
  const [heroIdx, setHeroIdx] = useState(0);
  useEffect(() => {
    if (heroVideo || heroSlides.length <= 1) return;
    const timer = setInterval(() => setHeroIdx((v) => (v + 1) % heroSlides.length), Math.max(1, premium.heroSeconds) * 1000);
    return () => clearInterval(timer);
  }, [heroVideo, heroSlides.length, premium.heroSeconds]);
  const heroActive = Math.min(heroIdx, heroSlides.length - 1);
  const heroLines = (heroSlides[heroActive]?.headline || heroSlides[0]?.headline || "").split("\n").filter(Boolean);
  const heroHasImage = heroSlides.some((s) => imageSrc(s.imageUrl || profile.coverUrl));
  const bannerHref = linkHref(premium.promoUrl);
  const cards = visible(doc, "product");
  const statement = (premium.quote || "").split("\n").map((s) => s.trim()).filter(Boolean);
  const aboutText = (premium.about || "").trim();
  const moodImg = imageSrc(premium.featureImageUrl);
  const infoHref = linkHref(premium.heroPillUrl || premium.siteUrl);
  const ctaHref = linkHref(premium.siteUrl || premium.promoUrl);
  const socials = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  const arrow = <span className="bar-arrow" aria-hidden>↗</span>;

  const heroNode = !isHidden("premium:hero") ? (
      <header
        className="bar-hero"
        style={{ ...coverStyle(premium.coverHeight), borderRadius: premium.heroSquareBottom ? "0" : "0 0 22px 22px" }}
      >
        {heroVideo ? (
          <HeroVideo videos={premium.heroVideos} seconds={premium.heroSeconds} posX={premium.heroPosX} posY={premium.heroPosY} className="bar-hero-img object-cover" />
        ) : heroHasImage ? (
          heroSlides.map((s, idx) => {
            const img = imageSrc(s.imageUrl || profile.coverUrl);
            return img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={idx}
                className="bar-hero-img"
                src={img}
                alt={brand}
                loading={idx === 0 ? "eager" : "lazy"}
                style={{ ...heroImgStyle(premium), opacity: idx === heroActive ? 1 : 0, transition: "opacity 0.9s ease" }}
              />
            ) : null;
          })
        ) : (
          <div className="bar-hero-img bar-ph" />
        )}
        {heroLines.length || premium.tagline ? <div className="bar-hero-shade" /> : null}
        {heroLines.length || premium.tagline ? (
          <div className="bar-hero-copy">
            {!isHidden("premium:text") && premium.tagline ? <span className="bar-eyebrow">{premium.tagline}</span> : null}
            {heroLines.length ? (
              <h1 className="bar-hero-title">
                {heroLines.map((line, index) => (
                  <span key={index}>{index === heroLines.length - 1 ? barDot(line) : line}</span>
                ))}
              </h1>
            ) : null}
          </div>
        ) : null}
      </header>
  ) : null;

  const bannerNode = !isHidden("premium:promo") && premium.promoBadge ? (
    <a className="bar-banner" href={bannerHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => bannerHref && track(handle, { kind: "block_click", blockId: "banner", target: bannerHref })}>
      {premium.promoBadge} {arrow}
    </a>
  ) : null;

  const navNode = !isHidden("premium:nav") && premium.navLinks.length ? (
    <nav className="bar-nav" aria-label="Atalhos">
      {premium.navLinks.slice(0, 3).map((item, index) =>
        item.label ? (
          <a key={index} href={linkHref(item.url) ?? "#"} target="_blank" rel="noopener noreferrer">
            <span className="bar-nav-num">{String(index + 1).padStart(2, "0")}</span>
            <span className="bar-nav-label">/ {item.label} {arrow}</span>
          </a>
        ) : null,
      )}
    </nav>
  ) : null;

  const experienceNode = (premium.sectionTitle || premium.heading || cards.length) ? (
    <section className="bar-section">
      {!isHidden("premium:text") && premium.sectionTitle ? <span className="bar-eyebrow bar-eyebrow-accent">{premium.sectionTitle}</span> : null}
      {!isHidden("premium:text") && premium.heading ? <h2 className="bar-h2">{barDot(premium.heading)}</h2> : null}
      {cards.length ? (
        <div className="bar-cards">
          {cards.map((block) => {
            const image = imageSrc(block.imageUrl);
            const href = linkHref(block.url);
            return (
              <BlockLink key={block.id} block={block} handle={handle} href={href} className="bar-card">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image} alt={block.title} loading="lazy" />
                ) : (
                  <span className="bar-card-ph" />
                )}
                <span className="bar-card-shade" />
                <span className="bar-card-copy">
                  <strong>{block.title}</strong>
                  {block.buttonText ? <span className="bar-card-cta">{block.buttonText} {arrow}</span> : null}
                </span>
              </BlockLink>
            );
          })}
        </div>
      ) : null}
    </section>
  ) : null;

  const statementNode = !isHidden("premium:text") && (statement.length || aboutText) ? (
    <section className="bar-statement">
      {statement.length ? (
        <p className="bar-statement-big">
          {statement.map((line, index) => (
            <span key={index} className={index === statement.length - 1 ? "bar-statement-accent" : undefined}>
              {barDot(line)}
            </span>
          ))}
        </p>
      ) : null}
      {aboutText ? <p className="bar-statement-sub">{aboutText}</p> : null}
    </section>
  ) : null;

  const moodNode = !isHidden("premium:feature") && (moodImg || premium.featureLabel) ? (
    <section className="bar-mood">
      {moodImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="bar-mood-img" src={moodImg} alt="" loading="lazy" />
      ) : (
        <div className="bar-mood-img bar-ph" />
      )}
      <div className="bar-mood-shade" />
      {premium.featureLabel ? <span className="bar-mood-label">{premium.featureLabel}</span> : null}
    </section>
  ) : null;

  const infoNode = (
    <section className="bar-info">
      <div className="bar-info-text">
        {!isHidden("premium:text") && premium.siteLabel ? (
          infoHref ? (
            <a className="bar-info-title" href={infoHref} target="_blank" rel="noopener noreferrer">
              {premium.siteLabel} {arrow}
            </a>
          ) : (
            <span className="bar-info-title">{premium.siteLabel}</span>
          )
        ) : null}
        {!isHidden("premium:text") && premium.credential ? <p className="bar-info-line">{premium.credential}</p> : null}
        {!isHidden("premium:text") && premium.promoNote ? <p className="bar-info-line">{premium.promoNote}</p> : null}
      </div>
      {socials.length ? (
        <nav className="bar-socials" aria-label="Redes sociais">
          {socials.map(({ social, href }) => (
            <a key={`${social.platform}-${href}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[social.platform]} onClick={() => track(handle, { kind: "social_click", target: social.platform })}>
              <SocialIcon platform={social.platform} />
            </a>
          ))}
        </nav>
      ) : null}
    </section>
  );

  const ctaNode = premium.promoButton ? (
    <a className="bar-cta" href={ctaHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => ctaHref && track(handle, { kind: "block_click", blockId: "cta", target: ctaHref })}>
      {premium.promoButton} {arrow}
    </a>
  ) : null;

  const barGroup = (id: string): React.ReactNode => {
    switch (id) {
      case "premium:hero":
        return heroNode;
      case "premium:promo":
        return (
          <>
            {bannerNode}
            {ctaNode}
          </>
        );
      case "premium:nav":
        return navNode;
      case "premium:text":
        return (
          <>
            {experienceNode}
            {statementNode}
            {infoNode}
          </>
        );
      case "premium:feature":
        return moodNode;
      default:
        return null;
    }
  };
  const barOrder = premium.partOrder.filter((id) => BAR_PARTS.includes(id));

  return (
    <div
      className="vita-premium premium-bar"
      style={{ "--bar-bg": theme.background, "--bar-text": theme.text, "--bar-accent": theme.accent } as React.CSSProperties}
    >
      {/* Top bar */}
      {!premium.hideName ? (
        <div className="bar-top">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="bar-top-logo" src={logo} alt={brand} />
          ) : (
            <span className="bar-wordmark">{brand}</span>
          )}
        </div>
      ) : null}

      {barOrder.length ? (
        <>
          {barOrder.map((id) => (
            <Fragment key={id}>{barGroup(id)}</Fragment>
          ))}
          {extra}
        </>
      ) : (
        <>
          {heroNode}
          {bannerNode}
          {navNode}
          {experienceNode}
          {statementNode}
          {moodNode}
          {extra}
          {infoNode}
          {ctaNode}
        </>
      )}

      {/* Footer */}
      <footer className="bar-footer">
        {!footerHidden(doc, plan) ? <span>{brand} © {year}</span> : null}
      </footer>
    </div>
  );
}

/* ---------- Casa (elegant restaurant concierge, carousel hero) ---------- */
function casaIcon(label: string) {
  const t = label.toLowerCase();
  const c = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "casa-link-icon" };
  if (t.includes("reserv") || t.includes("mesa") || t.includes("agend")) {
    return <svg {...c} aria-hidden><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>;
  }
  if (t.includes("ifood") || t.includes("peça") || t.includes("peca") || t.includes("pedi") || t.includes("delivery") || t.includes("entrega")) {
    return <svg {...c} aria-hidden><path d="M6 8h12l-1 12H7L6 8z" /><path d="M9 8a3 3 0 0 1 6 0" /></svg>;
  }
  if (t.includes("cardápio") || t.includes("cardapio") || t.includes("menu") || t.includes("prato")) {
    return <svg {...c} aria-hidden><path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4z" /><path d="M9 8h6M9 12h6" /></svg>;
  }
  if (t.includes("local") || t.includes("endere") || t.includes("cheg") || t.includes("mapa") || t.includes("onde")) {
    return <svg {...c} aria-hidden><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  }
  if (t.includes("whats") || t.includes("fala") || t.includes("contato")) {
    return <svg {...c} aria-hidden><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5z" /></svg>;
  }
  if (t.includes("insta") || t.includes("rede")) {
    return <svg {...c} aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>;
  }
  return <svg {...c} aria-hidden><path d="M4 3v18M8 3v6a2 2 0 0 1-4 0M18 3c-1.5 0-3 1.8-3 5s1.5 4 3 4m0 0v9" /></svg>;
}

function CasaHero({ slides, brand, credential, verified, coverHeight, seconds, videoOn, videos, posX, posY }: { slides: PremiumFields["heroSlides"]; brand: string; credential: string; verified: boolean; coverHeight: number; seconds: number; videoOn: boolean; videos: string[]; posX: number; posY: number }) {
  const [index, setIndex] = useState(0);
  const count = slides.length;
  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(() => setIndex((v) => (v + 1) % count), Math.max(1, seconds) * 1000);
    return () => clearInterval(timer);
  }, [count, seconds]);
  const active = count ? Math.min(index, count - 1) : 0;
  return (
    <header className="casa-hero" style={coverStyle(coverHeight)}>
      {videoOn ? (
        <>
          <HeroVideo videos={videos} seconds={seconds} posX={posX} posY={posY} className="absolute inset-0 h-full w-full object-cover" />
          <div className="casa-slide-shade" />
        </>
      ) : (
        <div className="casa-hero-track" style={{ transform: `translateX(-${active * 100}%)` }}>
          {(count ? slides : [{ imageUrl: "", headline: "" }]).map((slide, i) => {
            const img = imageSrc(slide.imageUrl);
            return (
              <div className="casa-slide" key={i}>
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt="" className="casa-slide-img" loading={i === 0 ? "eager" : "lazy"} />
                ) : (
                  <div className="casa-slide-img casa-ph" />
                )}
                <div className="casa-slide-shade" />
                {"headline" in slide && slide.headline ? <span className="casa-eyebrow">{slide.headline}</span> : null}
              </div>
            );
          })}
        </div>
      )}
      <div className="casa-logo">
        <span className="casa-logo-name">
          {brand}
          {verified ? <VerifiedCheck className="ml-1.5 inline h-[0.7em] w-[0.7em] align-middle" /> : null}
        </span>
        {credential ? <span className="casa-logo-sub">{credential}</span> : null}
      </div>
      {count > 1 ? (
        <div className="casa-bars" aria-hidden>
          {slides.map((_, i) => (
            <button key={i} type="button" className={i === active ? "on" : ""} onClick={() => setIndex(i)} aria-label={`Imagem ${i + 1}`} />
          ))}
        </div>
      ) : null}
    </header>
  );
}

function Casa({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const brand = profile.name || APP_NAME;
  const links = visible(doc, "link");
  const socials = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  return (
    <div
      className="vita-premium premium-casa"
      style={{ "--casa-bg": theme.background, "--casa-text": theme.text, "--casa-accent": theme.accent } as React.CSSProperties}
    >
      {!isHidden("premium:hero") ? (
        <CasaHero slides={premium.heroSlides} brand={brand} credential={premium.credential} verified={profile.verified} coverHeight={premium.coverHeight} seconds={premium.heroSeconds} videoOn={usesHeroVideo(premium)} videos={premium.heroVideos} posX={premium.heroPosX} posY={premium.heroPosY} />
      ) : null}
      <div className="casa-body">
        {!isHidden("premium:text") && premium.heading ? <h1 className="casa-heading">{premium.heading}</h1> : null}
        {links.length ? (
          <nav className="casa-links" aria-label="Atalhos">
            {links.map((block: LinkBlock) => (
              <PremiumLink key={block.id} block={block} handle={handle}>
                <BlockLink block={block} handle={handle} href={linkHref(block.url)} className="casa-link">
                  {casaIcon(block.label || block.title)}
                  <span className="casa-link-label">{block.title}</span>
                  <span className="casa-link-arrow" aria-hidden>↗</span>
                </BlockLink>
              </PremiumLink>
            ))}
          </nav>
        ) : null}
        {!isHidden("premium:text") && premium.promoNote ? <p className="casa-hours">{premium.promoNote}</p> : null}
        {socials.length ? (
          <nav className="casa-socials" aria-label="Redes sociais">
            {socials.map(({ social, href }) => (
              <a key={`${social.platform}-${href}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[social.platform]} onClick={() => track(handle, { kind: "social_click", target: social.platform })}>
                <SocialIcon platform={social.platform} />
              </a>
            ))}
          </nav>
        ) : null}
      </div>
      {extra}
    </div>
  );
}

/* ---------- Clinic (health professional: portrait cover, quick actions, days, services) ---------- */
// Every part of the model, in its default order. The owner can reorder them
// (premium.partOrder) and switch each one off (premium.hiddenParts).
const CLINIC_PARTS = ["premium:hero", "premium:site", "premium:stats", "premium:hours", "premium:promo", "premium:text", "premium:feature"];

const clinicIcon = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function clinicStatIcon(index: number) {
  if (index % 3 === 0) return <svg {...clinicIcon} aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
  if (index % 3 === 1) return <svg {...clinicIcon} aria-hidden><circle cx="9" cy="8" r="3.5" /><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 5a3.500 3.500 0 0 1 0 7M18 14a6 6 0 0 1 3.500 6" /></svg>;
  return <svg {...clinicIcon} aria-hidden><path d="M12 3l2.700 5.600 6.100.900-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.900z" /></svg>;
}

function Clinic({ doc, handle, plan, extra }: Props) {
  const { profile, theme, premium } = doc;
  const [aboutOpen, setAboutOpen] = useState(false);
  const brand = profile.name || APP_NAME;
  const photo = imageSrc(premium.heroSlides[0]?.imageUrl || profile.coverUrl);
  const isHidden = (sec: string) => premium.hiddenParts.includes(sec);
  const socials = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);
  // The name sits in the column left of the photo: its longest word sets the
  // font size, so a long surname shrinks instead of breaking or covering the photo.
  const nameLongest = Math.max(4, ...brand.split(/\s+/).map((word) => word.length));
  const stats = (visible(doc, "stats")[0]?.items ?? []).filter((item) => item.value.trim() || item.label.trim()).slice(0, 3);
  const services = visible(doc, "product");
  const links = visible(doc, "link");
  const hours = premium.hours.filter((day) => day.label.trim());
  const headingLines = (premium.heading || "").split("\n").map((s) => s.trim()).filter(Boolean);
  const aboutText = (premium.about || "").trim();
  const aboutHref = linkHref(premium.siteUrl);
  const ctaHref = linkHref(premium.promoUrl);
  const mapHref = linkHref(premium.featureUrl);
  const arrow = <svg {...clinicIcon} aria-hidden><path d="M7 17 17 7M9 7h8v8" /></svg>;
  // Cards sit lighter than a light background and slightly lifted on a dark one.
  const darkBg = textOn(theme.background) === "#ffffff";

  const cta = (label: string, blockId: string) =>
    label.trim() ? (
      <a className="clinic-cta" href={ctaHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => ctaHref && track(handle, { kind: "block_click", blockId, target: ctaHref })}>
        {label}
      </a>
    ) : null;

  const nodes: Record<string, React.ReactNode> = {
    "premium:hero": (
      <header className="clinic-cover" data-edit="premium:hero" style={coverStyle(premium.coverHeight)}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="clinic-photo" src={photo} alt={brand} style={heroImgStyle(premium)} />
        ) : null}
        <div className="clinic-who">
          {premium.heroPill.trim() ? <span className="clinic-rating">{premium.heroPill}</span> : null}
          {!premium.hideName ? (
            <h1 className="clinic-name" style={{ fontSize: `max(18px, min(clamp(28px, 8.8cqi, 38px), calc((46cqi - 24px) / ${(nameLongest * 0.56).toFixed(2)})))` }}>
              {brand}
              {profile.verified ? <VerifiedCheck className="ml-1.5 inline h-[0.6em] w-[0.6em] align-middle" /> : null}
            </h1>
          ) : null}
          {premium.credential.trim() ? <p className="clinic-cred">{premium.credential}</p> : null}
          {premium.tagline.trim() ? <p className="clinic-spec">{premium.tagline}</p> : null}
        </div>
      </header>
    ),
    "premium:site":
      premium.siteLabel.trim() || socials.length ? (
        <section className="clinic-actions" data-edit="premium:site">
          <div className="clinic-actions-row">
            {premium.siteLabel.trim() && (aboutText || aboutHref) ? (
              aboutText ? (
                <button type="button" className="clinic-pill" aria-expanded={aboutOpen} onClick={() => setAboutOpen((v) => !v)}>
                  <svg {...clinicIcon} aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
                  {premium.siteLabel}
                </button>
              ) : (
                <a className="clinic-pill" href={aboutHref ?? "#"} target="_blank" rel="noopener noreferrer">
                  <svg {...clinicIcon} aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
                  {premium.siteLabel}
                </a>
              )
            ) : (
              <span />
            )}
            {socials.length ? (
              <nav className="clinic-icons" aria-label="Contatos">
                {socials.slice(0, 4).map(({ social, href }) => (
                  <a key={`${social.platform}-${href}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[social.platform]} onClick={() => track(handle, { kind: "social_click", target: social.platform })}>
                    <SocialIcon platform={social.platform} />
                  </a>
                ))}
              </nav>
            ) : null}
          </div>
          {aboutText && aboutOpen ? <p className="clinic-about">{aboutText}</p> : null}
        </section>
      ) : null,
    "premium:stats": stats.length ? (
      <section className="clinic-card clinic-stats" data-edit="premium:stats">
        {stats.map((item, index) => (
          <div key={index} className="clinic-stat">
            {clinicStatIcon(index)}
            <div>
              <b>{item.value}</b>
              <span>{item.label}</span>
            </div>
          </div>
        ))}
      </section>
    ) : null,
    "premium:hours": hours.length ? (
      <section className="clinic-card" data-edit="premium:hours">
        {premium.sectionTitle.trim() || premium.promoNote.trim() ? (
          <div className="clinic-head">
            <h2>{premium.sectionTitle}</h2>
            <small>{premium.promoNote}</small>
          </div>
        ) : null}
        <div className="clinic-days">
          {hours.map((day, index) => (
            <div key={index} className={`clinic-day ${day.highlight ? "on" : ""} ${day.closed ? "off" : ""}`}>
              <b>{day.label}</b>
              {day.time.trim() ? <span>{day.time}</span> : null}
            </div>
          ))}
        </div>
      </section>
    ) : null,
    "premium:promo": premium.promoButton.trim() ? (
      <section className="clinic-cta-wrap" data-edit="premium:promo">
        {cta(premium.promoButton, "cta")}
      </section>
    ) : null,
    "premium:text":
      headingLines.length || services.length ? (
        <section className="clinic-card" data-edit="premium:text">
          {headingLines.length ? (
            <h2 className="clinic-title">
              {headingLines.map((line, index) => (
                <span key={index} className={index === headingLines.length - 1 && headingLines.length > 1 ? "strong" : undefined}>
                  {line}
                </span>
              ))}
            </h2>
          ) : null}
          {services.length ? (
            <div className="clinic-services">
              {services.map((block) => (
                <BlockLink key={block.id} block={block} handle={handle} href={linkHref(block.url)} className={`clinic-svc ${block.label.trim() ? "on" : ""}`}>
                  <span className="clinic-svc-top">
                    {block.label.trim() ? <em>{block.label}</em> : null}
                    <strong>{block.title}</strong>
                  </span>
                  <span className="clinic-svc-bottom">
                    <span>
                      {block.price.trim() ? <b>{block.price}</b> : null}
                      {block.description.trim() ? <small>{block.description}</small> : null}
                    </span>
                    <i>{arrow}</i>
                  </span>
                </BlockLink>
              ))}
            </div>
          ) : null}
        </section>
      ) : null,
    "premium:feature":
      premium.featureLabel.trim() || premium.featureTitle.trim() || links.length || premium.contactLabel.trim() ? (
        <section className="clinic-card" data-edit="premium:feature">
          {premium.featureLabel.trim() || premium.featureTitle.trim() ? (
            <a className="clinic-where" href={mapHref ?? "#"} target="_blank" rel="noopener noreferrer" onClick={(e) => (mapHref ? track(handle, { kind: "block_click", blockId: "map", target: mapHref }) : e.preventDefault())}>
              <i>
                <svg {...clinicIcon} aria-hidden><path d="M12 21s7-6.200 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
              </i>
              <span>
                {premium.featureLabel.trim() ? <b>{premium.featureLabel}</b> : null}
                {premium.featureTitle.trim() ? <small>{premium.featureTitle}</small> : null}
              </span>
            </a>
          ) : null}
          {links.length ? (
            <nav className="clinic-links" aria-label="Links">
              {links.map((block: LinkBlock) => (
                <PremiumLink key={block.id} block={block} handle={handle}>
                  <BlockLink block={block} handle={handle} href={linkHref(block.url)} className="clinic-link">
                    <span>{block.title}</span>
                    {arrow}
                  </BlockLink>
                </PremiumLink>
              ))}
            </nav>
          ) : null}
          {cta(premium.contactLabel, "cta-2")}
        </section>
      ) : null,
  };

  const order = [...premium.partOrder.filter((id) => CLINIC_PARTS.includes(id)), ...CLINIC_PARTS.filter((id) => !premium.partOrder.includes(id))];

  return (
    <div
      className="vita-premium premium-clinic"
      style={
        {
          "--cl-bg": theme.background,
          "--cl-text": theme.text,
          "--cl-accent": theme.accent,
          ...(darkBg ? { "--cl-soft": `color-mix(in srgb, ${theme.accent} 38%, ${theme.background})` } : {}),
          "--cl-card": darkBg ? `color-mix(in srgb, #ffffff 8%, ${theme.background})` : `color-mix(in srgb, #ffffff 74%, ${theme.background})`,
        } as React.CSSProperties
      }
    >
      <div className="clinic-inner">
        {order.map((id) => (isHidden(id) ? null : <Fragment key={id}>{nodes[id]}</Fragment>))}
        {extra}
        <footer className="clinic-footer">{!footerHidden(doc, plan) ? <span>{brand} © {year}</span> : null}</footer>
      </div>
    </div>
  );
}
