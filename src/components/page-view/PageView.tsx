"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type FormEvent } from "react";
import { SITE_DESIGNS, type Block, type PageDoc } from "@/lib/page/schema";
import { SOCIAL_LABELS } from "@/lib/page/constants";
import { spotifyEmbedUrl, youtubeEmbedUrl } from "@/lib/page/embed";
import { imageSrc, linkHref, mapsDirectionsUrl, mapsEmbedUrl, socialHref, vCard, videoSrc, whatsappHref } from "@/lib/page/links";
import { SocialIcon } from "./SocialIcon";
import { VerifiedCheck } from "./VerifiedCheck";
import { startVisit, track, trackDuration } from "./track";
import { AVATAR_RADII, buttonClass, themeVars } from "./theme";
import { canUseVerified } from "@/lib/entitlements";

// The premium designs are a large file. Pages that use one get it rendered on
// the server as before; visitors of every other page no longer download it.
const PremiumView = dynamic(() => import("./PremiumView").then((m) => m.PremiumView));

type Props = {
  doc: PageDoc;
  // Set on the published page; omitted in the editor preview, which then
  // neither records analytics nor submits forms.
  handle?: string;
  // In the editor, clicking a block opens its editor. The target is a block
  // id, or "appearance"/"profile" for premium field areas.
  onEdit?: (target: string) => void;
  // The owner's plan, so the footer credit can follow it (Profissional keeps
  // its own name; other plans show the Virtú.bio brand).
  plan?: string;
  footer?: React.ReactNode;
  // In gallery thumbnails a video cover is drawn as a still (its poster), so
  // dozens of previews don't autoplay at once.
  still?: boolean;
};

// Makes a preview block clickable in the editor: inner links/buttons are
// disabled and the whole block, on click, opens its editor.
function EditWrap({ onEdit, target, children }: { onEdit?: (t: string) => void; target: string; children: React.ReactNode }) {
  if (!onEdit) return <>{children}</>;
  return (
    <div
      role="button"
      tabIndex={0}
      data-edit={target}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onEdit(target);
      }}
      className="w-full cursor-pointer rounded-xl ring-2 ring-transparent transition hover:ring-blue-500/50 [&_a]:pointer-events-none [&_button]:pointer-events-none [&_input]:pointer-events-none"
    >
      {children}
    </div>
  );
}

// Clients' pages keep their original look, independent of Virtú's own UI tokens.
export function PageView(props: Props) {
  // The verified badge is a paid perk: a page whose plan was cancelled stops
  // showing it right away, without waiting for a republish.
  const doc =
    props.plan !== undefined && props.doc.profile.verified && !canUseVerified(props.plan)
      ? { ...props.doc, profile: { ...props.doc.profile, verified: false } }
      : props.doc;
  return (
    <div className="vita-original contents">
      <PageViewInner {...props} doc={doc} />
    </div>
  );
}

function PageViewInner({ doc, handle, plan, footer, still, onEdit }: Props) {
  const { theme } = doc;
  const blocks = doc.blocks.filter((block) => block.enabled);

  useEffect(() => {
    startVisit();
    const utm = new URLSearchParams(window.location.search);
    track(handle, {
      kind: "page_view",
      referrer: document.referrer,
      utmSource: utm.get("utm_source") ?? "",
      utmMedium: utm.get("utm_medium") ?? "",
      utmCampaign: utm.get("utm_campaign") ?? "",
    });
    const start = Date.now();
    let sent = false;
    const send = () => {
      if (sent) return;
      sent = true;
      trackDuration(handle, (Date.now() - start) / 1000);
    };
    const onHide = () => document.visibilityState === "hidden" && send();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", send);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", send);
    };
  }, [handle]);

  if (theme.premium) {
    // Each premium design renders a specific set of block types inside its own
    // layout. Any block the user adds whose type this design does NOT render
    // (e.g. a button/link on a restaurant model) is drawn inside the model,
    // just above the footer, with its chosen format — so adding any block
    // always works and is never dropped or double-rendered.
    const rendered = PREMIUM_RENDERS[theme.premium] ?? ["link", "product", "stats"];
    const extraBlocks = blocks.filter((block) => !rendered.includes(block.type));
    const extra = extraBlocks.length ? (
      <div
        style={{ ...themeVars(theme), ["--btn-bg"]: "#ffffff", ["--btn-text"]: "#111827" } as React.CSSProperties}
        className="px-5 pb-6 pt-2 text-[var(--page-text)]"
      >
        <div className="mx-auto flex w-full max-w-[520px] flex-col gap-3">
          {extraBlocks.map((block) => (
            <EditWrap key={block.id} onEdit={onEdit} target={block.id}>
              <BlockView block={block} doc={doc} handle={handle} editing={!!onEdit} />
            </EditWrap>
          ))}
        </div>
      </div>
    ) : null;
    return (
      <>
        <PremiumView doc={doc} handle={handle} plan={plan} onEdit={onEdit} still={still} extra={extra} />
        {/* The brand signature sits under the model's own footer, on the
            model's background colour so it blends with any design. */}
        {footer ? (
          <div style={{ background: theme.background }} className="px-5 pb-24 pt-2 [&>*]:!mt-2">
            {footer}
          </div>
        ) : null}
      </>
    );
  }

  const content = (
    <>
      <Header doc={doc} handle={handle} still={still} />
      {theme.layout === "band" ? null : <Socials doc={doc} handle={handle} />}
      <div className={`${headerHasContent(doc) ? "mt-7" : "mt-4"} flex w-full flex-col gap-3.5`}>
        {blocks.map((block) => (
          <EditWrap key={block.id} onEdit={onEdit} target={block.id}>
            <BlockView block={block} doc={doc} handle={handle} editing={!!onEdit} />
          </EditWrap>
        ))}
      </div>
      {footer}
      <FloatingWhatsapp doc={doc} handle={handle} />
    </>
  );

  return (
    <div style={themeVars(theme)} className="min-h-full bg-[var(--page-bg)] text-[var(--page-text)]">
      {theme.layout === "card" ? (
        <main className="mx-auto w-full max-w-[420px] px-4 py-10">
          <div className="flex flex-col items-center rounded-[28px] bg-white/90 px-5 pb-8 pt-10 shadow-2xl backdrop-blur">
            {content}
          </div>
        </main>
      ) : (
        <main className="mx-auto flex w-full max-w-[420px] flex-col items-center px-5 pb-10">{content}</main>
      )}
    </div>
  );
}

function Avatar({ doc, size }: { doc: PageDoc; size: string }) {
  const { profile, theme } = doc;
  if (profile.hideAvatar) return null;
  const src = imageSrc(profile.avatarUrl);
  const shape = AVATAR_RADII[theme.avatarShape];
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={profile.name} fetchPriority="high" decoding="async" className={`${size} ${shape} border-4 border-[var(--page-bg)] object-cover`} />;
  }
  return (
    <div className={`${size} ${shape} flex items-center justify-center bg-[var(--btn-bg)] text-3xl font-semibold text-[var(--btn-text)]`}>
      {profile.name.trim().charAt(0).toUpperCase() || "?"}
    </div>
  );
}

function Name({ doc, big = false }: { doc: PageDoc; big?: boolean }) {
  if (doc.profile.hideName) return null;
  return (
    <h1 className={`flex items-center justify-center gap-1.5 text-center font-bold [font-family:var(--heading-font)] ${big ? "text-4xl leading-tight tracking-tight" : "text-xl"}`}>
      {doc.profile.name}
      {doc.profile.verified ? <VerifiedCheck /> : null}
    </h1>
  );
}

function Bio({ doc }: { doc: PageDoc }) {
  if (!doc.profile.bio) return null;
  return <p className="mt-2 max-w-md whitespace-pre-line text-center text-[15px] opacity-80">{doc.profile.bio}</p>;
}

// An optional brand logo shown at the top of some headers.
function Logo({ doc, className = "mb-3 h-14 w-auto object-contain" }: { doc: PageDoc; className?: string }) {
  const src = imageSrc(doc.profile.logo);
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={doc.profile.name} decoding="async" className={className} />;
}

// A cover/hero slot: plays the cover video when there is one, otherwise shows
// the image. In thumbnails (still) the video is drawn as its poster instead.
// Rotating cover videos (muted loop), switching on a timer when 2+. One <video>
// element whose src swaps, so the surrounding layout/sizing never changes.
function RotatingVideos({ videos, seconds, poster, className, style, alt }: { videos: string[]; seconds: number; poster: string | null; className: string; style?: React.CSSProperties; alt: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (videos.length <= 1) return;
    const t = setInterval(() => setI((v) => (v + 1) % videos.length), Math.max(1, seconds) * 1000);
    return () => clearInterval(t);
  }, [videos.length, seconds]);
  const active = Math.min(i, videos.length - 1);
  return (
    <video key={videos[active]} src={videos[active]} poster={poster ?? undefined} autoPlay muted loop playsInline className={className} style={style} aria-label={alt || undefined} />
  );
}

// A cover image with its own framing (object-position percentages).
type CoverImg = { src: string; x: number; y: number };

// Rotating cover images, switching on a timer when 2+. One <img> whose src
// swaps (a clean cut); each image uses its own framing so it is centred the
// way the owner set it.
function RotatingImages({ images, seconds, className, style, alt }: { images: CoverImg[]; seconds: number; className: string; style?: React.CSSProperties; alt: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length <= 1) return;
    const t = setInterval(() => setI((v) => (v + 1) % images.length), Math.max(1, seconds) * 1000);
    return () => clearInterval(t);
  }, [images.length, seconds]);
  const active = Math.min(i, images.length - 1);
  const img = images[active];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={img.src} alt={alt} fetchPriority="high" decoding="async" className={className} style={{ ...style, objectPosition: `${img.x}% ${img.y}%` }} />;
}

// The cover of a simple-layout header: video(s) take priority, then image(s)
// (a carousel when 2+), then a fallback image (usually the avatar).
function CoverMedia({
  videos,
  images,
  seconds,
  fallback,
  alt,
  className,
  style,
}: {
  videos: string[];
  images: CoverImg[];
  seconds: number;
  fallback: string | null;
  alt: string;
  className: string;
  style?: React.CSSProperties;
}) {
  if (videos.length) return <RotatingVideos videos={videos} seconds={seconds} poster={images[0]?.src ?? fallback} className={className} style={style} alt={alt} />;
  if (images.length) return <RotatingImages images={images} seconds={seconds} className={className} style={style} alt={alt} />;
  // eslint-disable-next-line @next/next/no-img-element
  return fallback ? <img src={fallback} alt={alt} fetchPriority="high" decoding="async" className={className} style={style} /> : null;
}

function Header({ doc, handle, still }: { doc: PageDoc; handle?: string; still?: boolean }) {
  const { profile, theme } = doc;
  const avatarImg = imageSrc(profile.avatarUrl);
  const coverSeconds = profile.coverSeconds;
  // Resolve the cover from the type chooser. "video" uses coverVideos; any other
  // type still honours a legacy single coverVideo. "carousel" uses coverImages;
  // otherwise the single coverUrl.
  const coverVideos = (still ? [] : profile.coverType === "video" ? profile.coverVideos : profile.coverVideo ? [profile.coverVideo] : [])
    .map(videoSrc)
    .filter((x): x is string => !!x);
  const coverImages: CoverImg[] = (
    profile.coverType === "carousel"
      ? profile.coverImages.map((i) => ({ src: imageSrc(i.url), x: i.x, y: i.y }))
      : profile.coverUrl
        ? [{ src: imageSrc(profile.coverUrl), x: profile.coverPosX, y: profile.coverPosY }]
        : []
  ).filter((i): i is CoverImg => !!i.src);
  const hasCover = coverVideos.length > 0 || coverImages.length > 0;

  // The page starts straight with its blocks (a title block usually opens it).
  if (theme.layout === "blank") return <div className="pt-10" />;

  if (theme.layout === "name") {
    // Text-only header: the name set large in the heading font.
    return (
      <div className="flex flex-col items-center pt-14">
        <Logo doc={doc} />
        <Name doc={doc} big />
        <Bio doc={doc} />
      </div>
    );
  }

  if (theme.layout === "band") {
    // Stacked coloured bands: name, tagline and socials, each full-width.
    return (
      <div className="-mx-5 w-[calc(100%+2.5rem)] overflow-hidden">
        <div className="px-6 py-8 text-center" style={{ background: "var(--page-accent)", color: "var(--btn-text)" }}>
          <Logo doc={doc} className="mx-auto mb-3 h-12 w-auto object-contain" />
          <h1 className="flex items-center justify-center gap-1.5 text-3xl font-extrabold uppercase leading-tight tracking-tight [font-family:var(--heading-font)]">
            {profile.name}
            {profile.verified ? <VerifiedCheck className="h-6 w-6" /> : null}
          </h1>
        </div>
        {profile.bio ? (
          <div className="px-6 py-3 text-center text-sm font-medium" style={{ background: "color-mix(in srgb, var(--page-accent) 20%, var(--page-bg))" }}>
            {profile.bio}
          </div>
        ) : null}
        <div className="flex justify-center py-2.5" style={{ background: "color-mix(in srgb, var(--page-accent) 10%, var(--page-bg))" }}>
          <Socials doc={doc} handle={handle} />
        </div>
      </div>
    );
  }

  if (theme.layout === "cutout") {
    // Portrait inside an organic blob over a tinted field.
    return (
      <div className="flex flex-col items-center pt-10">
        <Name doc={doc} big />
        <div
          className="relative mt-4 h-72 w-64 overflow-hidden"
          style={{ borderRadius: "42% 58% 63% 37% / 41% 44% 56% 59%", background: "color-mix(in srgb, var(--page-accent) 18%, var(--page-bg))" }}
        >
          <CoverMedia videos={coverVideos} images={coverImages} seconds={coverSeconds} fallback={avatarImg} alt={profile.name} className="h-full w-full object-cover" />
        </div>
        <Bio doc={doc} />
      </div>
    );
  }

  if (theme.layout === "fullscreen") {
    // Full-bleed photo/video with the name centred over it (Cloud Layers).
    return (
      <div className="relative -mx-5 w-[calc(100%+2.5rem)]">
        <div className="relative aspect-[3/4] max-h-[640px] w-full">
          <CoverMedia videos={coverVideos} images={coverImages} seconds={coverSeconds} fallback={avatarImg} alt={profile.name} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-[var(--page-bg)]" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
            <Logo doc={doc} className="mb-3 h-12 w-auto object-contain" />
            <h1 className="flex items-center justify-center gap-1.5 text-4xl font-bold leading-tight tracking-tight [font-family:var(--heading-font)] drop-shadow">
              {profile.name}
              {profile.verified ? <VerifiedCheck className="h-7 w-7" /> : null}
            </h1>
            {profile.bio ? <p className="mt-2 max-w-xs whitespace-pre-line text-sm opacity-90 drop-shadow">{profile.bio}</p> : null}
            <span className="mt-5 text-2xl opacity-80" aria-hidden="true">↓</span>
          </div>
        </div>
      </div>
    );
  }

  if (theme.layout === "capacheia") {
    // A clean full-bleed photo/video cover with no text over it; the blocks
    // follow below on the page background.
    return (
      <div className="-mx-5 w-[calc(100%+2.5rem)]">
        <div className="relative aspect-[3/4] max-h-[560px] w-full">
          <CoverMedia videos={coverVideos} images={coverImages} seconds={coverSeconds} fallback={avatarImg} alt={profile.name} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[var(--page-bg)]" />
        </div>
      </div>
    );
  }

  if (theme.layout === "portrait") {
    // A large framed portrait at the top, name and bio below (profile-large).
    return (
      <div className="flex flex-col items-center pt-8">
        <div className="aspect-[3/4] w-full max-w-[320px] overflow-hidden rounded-[32px] ring-1 ring-black/10">
          <CoverMedia videos={coverVideos} images={coverImages} seconds={coverSeconds} fallback={avatarImg} alt={profile.name} className="h-full w-full object-cover" />
        </div>
        <div className="mt-5 flex flex-col items-center">
          <Logo doc={doc} className="mb-2 h-10 w-auto object-contain" />
          <Name doc={doc} big />
        </div>
        <Bio doc={doc} />
      </div>
    );
  }

  if (theme.layout === "poster") {
    // Full-width media with the name over its darkened bottom edge.
    return (
      <div className="relative -mx-5 w-[calc(100%+2.5rem)]">
        <CoverMedia videos={coverVideos} images={coverImages} seconds={coverSeconds} fallback={avatarImg} alt={profile.name} className="aspect-[4/5] max-h-[520px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent from-40% via-black/40 to-[var(--page-bg)]" />
        <div className="absolute inset-x-0 bottom-4 px-6 text-center">
          <div className="uppercase">
            <Name doc={doc} big />
          </div>
          <Bio doc={doc} />
        </div>
      </div>
    );
  }

  if (theme.layout === "hero") {
    // Big media across the top that fades into the page background. The hero
    // layout features the avatar (with a legacy cover video over it, if set).
    return (
      <div className="-mx-5 flex w-[calc(100%+2.5rem)] flex-col items-center">
        <div className="relative w-full">
          <CoverMedia videos={coverVideos} images={avatarImg ? [{ src: avatarImg, x: 50, y: 50 }] : []} seconds={coverSeconds} fallback={null} alt={profile.name} className="aspect-[4/5] max-h-[460px] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent from-55% to-[var(--page-bg)]" />
          <div className="absolute inset-x-0 bottom-2 px-5">
            <Name doc={doc} big />
          </div>
        </div>
        <div className="px-5">
          <Bio doc={doc} />
        </div>
      </div>
    );
  }

  // Show the cover (image/carousel/video) at the top whenever one is set — on
  // the classic and card layouts too, so adding a cover appears right away.
  const showBanner = hasCover;
  // Full-width cover band shaped by a format preset (aspect ratio, so it looks
  // the same on phone and computer). The image fills it; the owner drags it to
  // choose what shows. Corners round only when "Arredondadas" is chosen.
  const coverRadius = profile.coverRounded ? "rounded-[1.4rem]" : "";
  // Width over height: the format's own proportion, made shorter or taller by
  // the owner's height choice.
  const coverAspect = (COVER_ASPECT[profile.coverFormat] ?? COVER_ASPECT.vertical) / ((profile.coverTall ?? 100) / 100);
  const hasHeader = headerHasContent(doc);
  // The owner's size choice: under 100% the band shrinks and centres; over
  // 100% the image zooms in around the point chosen when positioning it.
  const coverScale = profile.coverScale ?? 100;
  const coverWidth = Math.min(profile.coverWidth ?? 100, coverScale < 100 ? coverScale : 100);
  const coverGap = !!profile.coverGap;
  const coverBleed = coverWidth >= 100 && !coverGap;
  const coverZoom = Math.max(100, coverScale) / 100;
  // "Original" lets a single image set the band's proportion (nothing cropped).
  const coverNatural = profile.coverFormat === "original" && coverVideos.length === 0 && coverImages.length === 1;
  const zoomOrigin = coverImages.length === 1 ? `${coverImages[0].x}% ${coverImages[0].y}%` : "50% 50%";
  return (
    <>
      {showBanner ? (
        <div
          className={`relative overflow-hidden ${coverRadius} ${coverBleed ? "-mx-5 w-[calc(100%+2.5rem)]" : "mx-auto"} ${coverGap ? "mt-5" : ""}`}
          style={{ aspectRatio: coverNatural ? undefined : coverAspect, width: coverBleed ? undefined : `${coverWidth}%` }}
        >
          <CoverMedia
            videos={coverVideos}
            images={coverImages}
            seconds={coverSeconds}
            fallback={null}
            alt=""
            className={coverNatural ? "block h-auto w-full" : "absolute inset-0 h-full w-full object-cover"}
            style={coverZoom > 1 ? { transform: `scale(${coverZoom})`, transformOrigin: zoomOrigin } : undefined}
          />
          {profile.coverShade ? <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-[var(--page-bg)]" /> : null}
        </div>
      ) : null}
      {hasHeader ? (
        <div className={`flex flex-col items-center ${showBanner ? "pt-4" : theme.layout === "card" ? "" : "pt-12"}`}>
          <Avatar doc={doc} size="h-24 w-24" />
          <div className="mt-4 flex flex-col items-center">
            <Logo doc={doc} className="mb-2 h-10 w-auto object-contain" />
            <Name doc={doc} />
          </div>
          <Bio doc={doc} />
        </div>
      ) : null}
    </>
  );
}

// The aspect ratio for each cover format preset.
const COVER_ASPECT: Record<string, number> = {
  horizontal: 16 / 9,
  vertical: 4 / 5,
  full: 2 / 3,
};

// True when the header (avatar, name, bio or logo) has anything to show. When
// empty, the header block is skipped so the cover sits right above the blocks.
function headerHasContent(doc: PageDoc): boolean {
  const p = doc.profile;
  return !p.hideAvatar || (!p.hideName && !!p.name) || !!p.bio || !!imageSrc(p.logo);
}

function Socials({ doc, handle }: { doc: PageDoc; handle?: string }) {
  const links = doc.socials
    .map((social) => ({ social, href: socialHref(social) }))
    .filter((item): item is { social: (typeof doc.socials)[number]; href: string } => !!item.href);
  if (links.length === 0) return null;
  const icons = doc.theme.socialStyle === "icons";
  return (
    <nav className={`mt-4 flex flex-wrap justify-center ${icons ? "gap-1" : "gap-2"}`}>
      {links.map(({ social, href }) => (
        <a
          key={`${social.platform}-${href}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={SOCIAL_LABELS[social.platform]}
          onClick={() => track(handle, { kind: "social_click", target: social.platform })}
          className={
            icons
              ? "flex h-11 w-11 items-center justify-center rounded-full opacity-85 transition hover:scale-110 hover:opacity-100"
              : "rounded-full border border-current/25 px-3 py-1 text-sm opacity-85 hover:opacity-100"
          }
        >
          {icons ? <SocialIcon platform={social.platform} className="h-[22px] w-[22px]" /> : SOCIAL_LABELS[social.platform]}
        </a>
      ))}
    </nav>
  );
}

function Heading({ text, style }: { text: string; style: Extract<Block, { type: "heading" }>["style"] }) {
  switch (style) {
    case "divider":
      return (
        <div className="mt-3 flex w-full items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] opacity-70">
          <span className="h-px flex-1 bg-current opacity-40" />
          {text}
          <span className="h-px flex-1 bg-current opacity-40" />
        </div>
      );
    case "section":
      return <h2 className="mt-4 text-center text-xs font-bold uppercase tracking-[0.25em] text-[var(--page-accent)]">{text}</h2>;
    case "display":
      return <h2 className="mt-2 text-center text-3xl font-bold leading-tight [font-family:var(--heading-font)]">{text}</h2>;
    case "badge":
      return (
        <span className="mt-2 self-center rounded-full border border-[var(--page-accent)] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--page-accent)]">
          {text}
        </span>
      );
    default:
      return <h2 className="mt-3 text-center text-base font-semibold [font-family:var(--heading-font)]">{text}</h2>;
  }
}

function FloatingWhatsapp({ doc, handle }: { doc: PageDoc; handle?: string }) {
  const href = whatsappHref(doc.profile.floatingWhatsapp, "");
  if (!href) return null;
  // Sticky rather than fixed, so it stays inside the editor's phone preview too.
  return (
    <div className="pointer-events-none sticky bottom-4 z-10 -mb-14 mt-4 flex w-full justify-end">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        onClick={() => track(handle, { kind: "social_click", target: "whatsapp" })}
        className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
      >
        <SocialIcon platform="whatsapp" className="h-7 w-7" />
      </a>
    </div>
  );
}

// Shown dimmed in the editor preview while a block is missing what it needs;
// visitors never see it.
function Placeholder({ handle, className, children }: { handle?: string; className: string; children: React.ReactNode }) {
  return handle ? null : <span className={`${className} opacity-40`}>{children}</span>;
}

const softBox = "rounded-[var(--box-radius)] bg-[color-mix(in_srgb,var(--page-text)_7%,transparent)]";

// Readable text colour (dark or white) for a given button background.
function textOn(hex: string): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return "#111827";
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#111827" : "#ffffff";
}

// Which block types each premium design draws inside its own layout. Anything
// not listed is appended below the design (see the premium branch of PageView),
// so every added block shows exactly once on every model.
const PREMIUM_RENDERS: Record<string, string[]> = {
  authority: ["link"],
  spotlight: ["link"],
  ecosystem: ["link", "stats"],
  experience: ["stats", "heading", "text", "youtube", "link"],
  catalog: ["product"],
  store: ["product"],
  lookbook: ["product"],
  mosaic: ["product"],
  dropz: ["product"],
  promo: ["link"],
  menu: ["product"],
  bistro: ["product"],
  bar: ["product"],
  casa: ["link"],
  clinic: ["link", "product", "stats"],
};
for (const design of SITE_DESIGNS) PREMIUM_RENDERS[design] = ["link", "product", "stats"];
// The artwork model draws only its links; any other block shows below the art.
PREMIUM_RENDERS.natalarte = ["link"];

// Scheduling block in "reveal" mode: a button that, on click, opens the
// calendar embed in place (the visitor picks a date and time without leaving
// the page). In the editor preview the button is disabled, so clicking it
// opens the block's editor instead.
function ScheduleReveal({
  buttonClassName,
  buttonLabel,
  embed,
  onOpen,
}: {
  buttonClassName: string;
  buttonLabel: React.ReactNode;
  embed: React.ReactNode;
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (open) return <>{embed}</>;
  return (
    <div className="px-4 pb-4">
      <button
        type="button"
        className={buttonClassName}
        onClick={() => {
          setOpen(true);
          onOpen?.();
        }}
      >
        {buttonLabel}
      </button>
    </div>
  );
}

function BlockView({ block, doc, handle, editing = false }: { block: Block; doc: PageDoc; handle?: string; editing?: boolean }) {
  const btn = buttonClass(doc.theme);
  const click = (target: string) => track(handle, { kind: "block_click", blockId: block.id, target });
  switch (block.type) {
    case "link": {
      const realHref = linkHref(block.url);
      // On the live page an address-less link is just a placeholder. In the
      // editor we still show the chosen format (not clickable) so changing
      // "Clássico / Destaque / Cartão" is visible before a link is typed.
      if (!realHref && !editing) return <Placeholder handle={handle} className={btn}>{block.title || "Link sem endereço"}</Placeholder>;
      const href = realHref ?? "#";
      const thumb = imageSrc(block.imageUrl);
      // Optional icon shown next to the button text (a logo like iFood/WhatsApp).
      // Shown whole (object-contain) so it is never cropped. Falls back to the
      // thumbnail image for the small left slot on classic/card buttons.
      const icon = imageSrc(block.icon);
      const leftIcon = icon ?? thumb;
      const accent = block.accent || "var(--page-accent)";
      if (block.display === "banner") {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => click(href)}
            className={`relative flex min-h-[168px] w-full flex-col items-start justify-end overflow-hidden rounded-[var(--box-radius)] p-5 text-left text-white transition-transform hover:scale-[1.01] ${block.highlight ? "btn-highlight" : ""}`}
            style={{ background: `linear-gradient(135deg, ${accent}, #0b0b12)` }}
          >
            {thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumb} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: `50% ${block.imagePosY}%` }} loading="lazy" />
            ) : null}
            {block.bannerShade ? <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/5" /> : null}
            <span className="relative flex flex-col items-start gap-2">
              {icon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={icon} alt="" className="h-11 w-11 rounded-xl bg-white/90 object-contain p-1.5" loading="lazy" />
              ) : null}
              {block.label ? (
                <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider" style={{ background: accent }}>
                  {block.label}
                </span>
              ) : null}
              <span className="text-xl font-bold leading-tight [font-family:var(--heading-font)]">{block.title}</span>
              {block.subtitle ? <span className="text-sm opacity-85">{block.subtitle}</span> : null}
              {block.buttonText ? (
                <span className="mt-1 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black">{block.buttonText} →</span>
              ) : null}
            </span>
          </a>
        );
      }
      if (block.display === "card") {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => click(href)}
            className={`${softBox} flex w-full items-center gap-3 p-4 text-left transition-transform hover:scale-[1.01] ${block.highlight ? "btn-highlight" : ""}`}
          >
            {leftIcon ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={leftIcon} alt="" loading="lazy" decoding="async" className={`h-14 w-14 shrink-0 rounded-[calc(var(--box-radius)*0.7)] ${icon ? "bg-white object-contain p-1.5" : "object-cover"}`} />
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col">
              {block.label ? (
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
                  {block.label}
                </span>
              ) : null}
              <span className="font-semibold leading-snug">{block.title}</span>
              {block.subtitle ? <span className="text-sm opacity-70">{block.subtitle}</span> : null}
            </span>
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg" style={{ background: accent, color: "#fff" }}>
              ↗
            </span>
          </a>
        );
      }
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} relative ${leftIcon ? "px-16" : ""} ${block.highlight ? "btn-highlight" : ""}`}
          style={block.buttonColor ? { background: block.buttonColor, color: textOn(block.buttonColor), borderColor: block.buttonColor } : undefined}
          onClick={() => click(href)}
        >
          {leftIcon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={leftIcon} alt="" loading="lazy" decoding="async" className="absolute left-2 top-1/2 h-9 w-9 -translate-y-1/2 rounded-[calc(var(--btn-radius)*0.8)] object-contain" />
          ) : null}
          {block.title || href}
        </a>
      );
    }
    case "heading":
      return <Heading text={block.text} style={block.style} />;
    case "text":
      if (block.style === "footer") return <p className="mt-4 whitespace-pre-line text-center text-xs opacity-60">{block.text}</p>;
      if (block.style === "quote") {
        return (
          <section className={`${softBox} w-full p-5 text-center`}>
            {block.title ? (
              <p className="text-xl font-bold uppercase leading-tight [font-family:var(--heading-font)]">{block.title}</p>
            ) : null}
            <p className="mt-3 whitespace-pre-line text-[15px] opacity-80">{block.text}</p>
          </section>
        );
      }
      return <p className="whitespace-pre-line text-center text-[15px] opacity-85">{block.text}</p>;
    case "stats":
      return (
        <section className={`grid w-full gap-2.5 ${block.items.length >= 3 ? "grid-cols-3" : block.items.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
          {block.items.map((item, index) => (
            <div key={index} className={`${softBox} px-2 py-4 text-center`}>
              <div className="text-2xl font-bold text-[var(--page-accent)] [font-family:var(--heading-font)]">{item.value}</div>
              <div className="mt-1 text-xs leading-snug opacity-75">{item.label}</div>
            </div>
          ))}
        </section>
      );
    case "youtube": {
      const src = youtubeEmbedUrl(block.url);
      if (!src) return null;
      return (
        <iframe
          src={src}
          title="Vídeo do YouTube"
          className="aspect-video w-full rounded-[var(--box-radius)]"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      );
    }
    case "spotify": {
      const src = spotifyEmbedUrl(block.url);
      if (!src) return null;
      return (
        <iframe
          src={src}
          title="Spotify"
          className="h-[152px] w-full rounded-xl"
          allow="encrypted-media"
          loading="lazy"
        />
      );
    }
    case "faq":
      return (
        <section className="w-full">
          {block.title ? <h2 className="mb-2 text-center font-semibold">{block.title}</h2> : null}
          <div className="flex flex-col gap-2">
            {block.items.map((item, index) => (
              <details key={index} className={`${softBox} px-4 py-3`}>
                <summary className="cursor-pointer font-medium">{item.question}</summary>
                <p className="mt-2 whitespace-pre-line text-[15px] opacity-85">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      );
    case "countdown":
      return <Countdown title={block.title} endsAt={block.endsAt} />;
    case "subscribe":
      return <SubscribeForm block={block} handle={handle} owner={ownerLabel(doc, handle)} buttonClassName={btn} />;
    case "form":
      return <FormBlock block={block} handle={handle} owner={ownerLabel(doc, handle)} buttonClassName={btn} />;
    case "whatsapp": {
      const href = whatsappHref(block.phone, block.message);
      const label = (
        <span className="flex items-center justify-center gap-2">
          <SocialIcon platform="whatsapp" className="h-5 w-5" />
          {block.buttonText || "WhatsApp"}
        </span>
      );
      if (!href) return <Placeholder handle={handle} className={btn}>{label}</Placeholder>;
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={btn} onClick={() => click("whatsapp")}>
          {label}
        </a>
      );
    }
    case "schedule": {
      const href = linkHref(block.url);
      const calIcon = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M3 10h18M8 2v4M16 2v4" />
        </svg>
      );
      const header = (
        <div className="flex items-start gap-3 p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: "var(--page-accent)" }}>
            {calIcon}
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold">{block.title || "Agende um horário"}</h2>
            {block.description ? <p className="mt-0.5 text-[15px] opacity-80">{block.description}</p> : null}
          </div>
        </div>
      );
      const embed = (
        <>
          <iframe
            src={href ?? ""}
            title={block.title || "Agendamento"}
            className="h-[620px] w-full border-0 bg-white"
            loading="lazy"
            // The embedded site keeps working (scripts, forms, its own login)
            // but can only move the whole tab after a click from the visitor.
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
            referrerPolicy="strict-origin-when-cross-origin"
          />
          <a href={href ?? "#"} target="_blank" rel="noopener noreferrer" onClick={() => href && click(href)} className="block px-4 py-3 text-center text-sm font-medium underline opacity-80">
            Não consegue ver a agenda? Abrir em nova aba
          </a>
        </>
      );
      const buttonLabel = (
        <span className="flex items-center justify-center gap-2">
          {calIcon}
          {block.buttonText || "Agendar horário"}
        </span>
      );
      return (
        <section className={`${softBox} w-full overflow-hidden`}>
          {header}
          {!href ? (
            <div className="px-4 pb-4">
              <Placeholder handle={handle} className={btn}>{buttonLabel}</Placeholder>
            </div>
          ) : block.display === "inline" ? (
            embed
          ) : block.display === "reveal" ? (
            <ScheduleReveal buttonClassName={btn} buttonLabel={buttonLabel} embed={embed} onOpen={() => click(href)} />
          ) : (
            <div className="px-4 pb-4">
              <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => click(href)} className={btn}>
                {buttonLabel}
              </a>
            </div>
          )}
        </section>
      );
    }
    case "image": {
      const src = imageSrc(block.imageUrl);
      if (!src) return <Placeholder handle={handle} className={`${softBox} block w-full py-10 text-center`}>Imagem sem endereço</Placeholder>;
      // eslint-disable-next-line @next/next/no-img-element
      const img = <img src={src} alt={block.alt} className="w-full rounded-[var(--box-radius)] object-cover" loading="lazy" />;
      const href = linkHref(block.url);
      if (!href) return img;
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="block transition-transform hover:scale-[1.01]" onClick={() => click(href)}>
          {img}
        </a>
      );
    }
    case "product": {
      const src = imageSrc(block.imageUrl);
      const href = linkHref(block.url);
      return (
        <section className={`${softBox} w-full overflow-hidden`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {src ? <img src={src} alt={block.title} className="aspect-[4/3] w-full object-cover" loading="lazy" /> : null}
          <div className="flex flex-col gap-1.5 p-4">
            {block.label ? (
              <span className="self-start rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white" style={{ background: "var(--page-accent)" }}>
                {block.label}
              </span>
            ) : null}
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold">{block.title}</h2>
              {(() => {
                const label =
                  block.payWithStripe && block.amountCents > 0
                    ? (block.amountCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
                    : block.price;
                return label ? <span className="shrink-0 font-bold">{label}</span> : null;
              })()}
            </div>
            {block.description ? <p className="whitespace-pre-line text-[15px] opacity-80">{block.description}</p> : null}
            {block.payWithStripe && block.amountCents > 0 ? (
              <BuyButton handle={handle} blockId={block.id} className={`${btn} mt-2`}>
                {block.buttonText || "Comprar"}
              </BuyButton>
            ) : href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className={`${btn} mt-2`} onClick={() => click(href)}>
                {block.buttonText || "Comprar"}
              </a>
            ) : (
              <Placeholder handle={handle} className={`${btn} mt-2`}>{block.buttonText || "Comprar"}</Placeholder>
            )}
          </div>
        </section>
      );
    }
    case "map": {
      const address = block.address.trim();
      if (!address) return <Placeholder handle={handle} className={`${softBox} block w-full py-10 text-center`}>Mapa sem endereço</Placeholder>;
      return (
        <section className="flex w-full flex-col gap-2.5">
          {block.title ? <h2 className="text-center font-semibold">{block.title}</h2> : null}
          <iframe
            src={mapsEmbedUrl(address)}
            title={`Mapa: ${address}`}
            className="h-56 w-full rounded-[var(--box-radius)]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <p className="text-center text-sm opacity-75">{address}</p>
          <a href={mapsDirectionsUrl(address)} target="_blank" rel="noopener noreferrer" className={btn} onClick={() => click("maps")}>
            Como chegar
          </a>
        </section>
      );
    }
    case "contact": {
      const ready = block.name.trim() && (block.phone.trim() || block.email.trim());
      if (!ready) return <Placeholder handle={handle} className={btn}>{block.buttonText || "Salvar contato"}</Placeholder>;
      return (
        <button
          type="button"
          className={btn}
          onClick={() => {
            click("vcard");
            const url = URL.createObjectURL(new Blob([vCard(block)], { type: "text/vcard" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = `${block.name.trim() || "contato"}.vcf`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}
        >
          {block.buttonText || "Salvar contato"}
        </button>
      );
    }
    case "gallery": {
      const items = block.items.map((item) => ({ src: imageSrc(item.imageUrl), href: linkHref(item.url) })).filter((item) => item.src);
      if (items.length === 0) return <Placeholder handle={handle} className={`${softBox} block w-full py-10 text-center`}>Galeria sem fotos</Placeholder>;
      const picture = (src: string, cls: string) =>
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className={cls} loading="lazy" />;
      const wrap = (index: number, href: string | null, inner: React.ReactNode) =>
        href ? (
          <a key={index} href={href} target="_blank" rel="noopener noreferrer" className="block shrink-0 transition-transform hover:scale-[1.02]" onClick={() => click(href)}>
            {inner}
          </a>
        ) : (
          <div key={index} className="shrink-0">{inner}</div>
        );
      if (block.display === "carousel") {
        // A horizontal strip that scrolls (Action Ready style).
        return (
          <section className="-mx-5 w-[calc(100%+2.5rem)]">
            {block.title ? <h2 className="mb-2.5 px-5 text-center font-semibold [font-family:var(--heading-font)]">{block.title}</h2> : null}
            <div className="flex snap-x gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((item, index) => wrap(index, item.href, picture(item.src!, "h-44 w-36 snap-start rounded-[calc(var(--box-radius)*0.8)] object-cover")))}
            </div>
          </section>
        );
      }
      const cols = items.length === 1 ? "grid-cols-1" : items.length === 2 || items.length === 4 ? "grid-cols-2" : "grid-cols-3";
      return (
        <section className="w-full">
          {block.title ? <h2 className="mb-2.5 text-center font-semibold [font-family:var(--heading-font)]">{block.title}</h2> : null}
          <div className={`grid gap-2 ${cols}`}>
            {items.map((item, index) => wrap(index, item.href, picture(item.src!, "aspect-square w-full rounded-[calc(var(--box-radius)*0.8)] object-cover")))}
          </div>
        </section>
      );
    }
    case "videos": {
      const items = block.items.map((item) => ({ src: videoSrc(item.url), poster: imageSrc(item.poster) })).filter((item) => item.src);
      if (items.length === 0) return <Placeholder handle={handle} className={`${softBox} block w-full py-10 text-center`}>Nenhum vídeo</Placeholder>;
      const cell = (src: string, poster: string | null, cls: string) => (
        <video
          src={src}
          poster={poster ?? undefined}
          controls
          playsInline
          preload="metadata"
          className={cls}
          onPlay={() => click("video")}
        />
      );
      if (block.display === "carousel") {
        return (
          <section className="-mx-5 w-[calc(100%+2.5rem)]">
            {block.title ? <h2 className="mb-2.5 px-5 text-center font-semibold [font-family:var(--heading-font)]">{block.title}</h2> : null}
            <div className="flex snap-x gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((item, index) => (
                <div key={index} className="shrink-0">{cell(item.src!, item.poster, "aspect-[9/16] h-56 w-auto snap-start rounded-[calc(var(--box-radius)*0.8)] bg-black object-cover")}</div>
              ))}
            </div>
          </section>
        );
      }
      return (
        <section className="w-full">
          {block.title ? <h2 className="mb-2.5 text-center font-semibold [font-family:var(--heading-font)]">{block.title}</h2> : null}
          <div className="grid grid-cols-2 gap-2">
            {items.map((item, index) => (
              <div key={index}>{cell(item.src!, item.poster, "aspect-[9/16] w-full rounded-[calc(var(--box-radius)*0.8)] bg-black object-cover")}</div>
            ))}
          </div>
        </section>
      );
    }
  }
}

function Countdown({ title, endsAt }: { title: string; endsAt: string }) {
  // Rendered empty on the server and filled after mount, so the server's
  // clock never mismatches the visitor's during hydration.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const end = Date.parse(endsAt);
  if (Number.isNaN(end)) return null;
  const left = now === null ? null : Math.max(0, end - now);
  const parts =
    left === null
      ? null
      : [
          ["dias", Math.floor(left / 86_400_000)],
          ["horas", Math.floor(left / 3_600_000) % 24],
          ["min", Math.floor(left / 60_000) % 60],
          ["seg", Math.floor(left / 1000) % 60],
        ];
  return (
    <section className="w-full rounded-[var(--box-radius)] bg-[color-mix(in_srgb,var(--page-text)_7%,transparent)] p-4 text-center">
      <p className="font-medium">{title}</p>
      <div className="mt-2 flex justify-center gap-4 tabular-nums">
        {(parts ?? []).map(([label, value]) => (
          <div key={label}>
            <div className="text-2xl font-bold">{String(value).padStart(2, "0")}</div>
            <div className="text-xs opacity-70">{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function BuyButton({
  handle,
  blockId,
  className,
  children,
}: {
  handle?: string;
  blockId: string;
  className: string;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<"idle" | "loading" | "error" | "unavailable">("idle");

  async function buy() {
    if (!handle) return; // Editor preview: no real checkout.
    setState("loading");
    const res = await fetch("/api/buy", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ handle, blockId }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { ok?: boolean; url?: string; error?: string } | null;
    if (data?.ok && data.url) {
      window.location.href = data.url;
      return;
    }
    setState(data?.error === "sem_pagamento" ? "unavailable" : "error");
  }

  return (
    <>
      <button type="button" onClick={buy} disabled={state === "loading"} className={className}>
        {state === "loading" ? "Abrindo pagamento..." : children}
      </button>
      {state === "unavailable" ? (
        <p className="text-center text-xs opacity-70">Pagamento indisponível no momento.</p>
      ) : state === "error" ? (
        <p className="text-center text-xs opacity-70">Não deu certo. Tente de novo.</p>
      ) : null}
    </>
  );
}

// Who receives what a visitor types on the page: its owner (the controller
// under LGPD), named in the notice under every form.
function ownerLabel(doc: PageDoc, handle?: string): string {
  return doc.profile.name.trim() || (handle ? `@${handle}` : "o dono desta página");
}

function ConsentNote({ owner, purpose }: { owner: string; purpose: string }) {
  return (
    <p className="text-center text-[11px] leading-snug opacity-70">
      Ao enviar, seus dados vão para <b>{owner}</b>, responsável por eles, para {purpose}. Você pode pedir a exclusão a qualquer momento.{" "}
      <a href="/privacidade" target="_blank" rel="noreferrer" className="underline">
        Política de Privacidade
      </a>
    </p>
  );
}

function SubscribeForm({
  block,
  handle,
  owner,
  buttonClassName,
}: {
  owner: string;
  block: Extract<Block, { type: "subscribe" }>;
  handle?: string;
  buttonClassName: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!handle) return;
    const form = new FormData(event.currentTarget);
    setState("sending");
    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        handle,
        blockId: block.id,
        email: form.get("email") ?? "",
        phone: form.get("phone") ?? "",
      }),
    }).catch(() => null);
    setState(response?.ok ? "done" : "error");
  }

  const input =
    "w-full rounded-[var(--btn-radius)] border border-current/25 bg-transparent px-4 py-3 outline-none focus:border-current/60";

  if (state === "done") {
    return <p className="rounded-[var(--btn-radius)] p-4 text-center font-medium">{block.thankYouMessage}</p>;
  }
  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2.5">
      <p className="text-center font-semibold">{block.title}</p>
      <input name="email" type="email" required placeholder="Seu e-mail" className={input} />
      {block.collectPhone ? (
        <input name="phone" type="tel" placeholder="Seu WhatsApp (opcional)" className={input} />
      ) : null}
      <button type="submit" disabled={state === "sending"} className={buttonClassName}>
        {state === "sending" ? "Enviando..." : block.buttonText}
      </button>
      <ConsentNote owner={owner} purpose="entrar em contato com você e enviar novidades" />
      {state === "error" ? <p className="text-center text-sm">Não deu certo. Tente de novo.</p> : null}
    </form>
  );
}

function FormBlock({
  block,
  handle,
  owner,
  buttonClassName,
}: {
  owner: string;
  block: Extract<Block, { type: "form" }>;
  handle?: string;
  buttonClassName: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const answers = block.fields.map((f, i) => {
      const name = `f${i}`;
      const value =
        f.type === "checkbox"
          ? data.getAll(name).map(String).filter(Boolean).join(", ")
          : String(data.get(name) ?? "").trim();
      return { label: f.label || `Campo ${i + 1}`, value };
    });

    // In the editor preview there is no page to submit to, so just simulate.
    if (!handle) {
      setState("done");
      return;
    }

    // Save the response to the panel (best-effort).
    setState("sending");
    fetch("/api/form", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ handle, blockId: block.id, answers }),
    }).catch(() => null);

    // Open WhatsApp with the answers pre-filled.
    const lines = answers.filter((a) => a.value).map((a) => `*${a.label}:* ${a.value}`);
    const message = [block.title, ...lines].filter(Boolean).join("\n");
    const href = whatsappHref(block.whatsapp, message);
    if (href) window.open(href, "_blank", "noopener");

    setState("done");
  }

  const input =
    "w-full rounded-[var(--btn-radius)] border border-current/25 bg-transparent px-4 py-3 outline-none focus:border-current/60";

  if (state === "done") {
    return <p className="rounded-[var(--btn-radius)] p-4 text-center font-medium">{block.thankYouMessage}</p>;
  }

  const formLogo = imageSrc(block.logoUrl);
  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2.5 text-left">
      {formLogo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={formLogo} alt="" loading="lazy" decoding="async" className="mx-auto mb-1 max-h-20 w-auto object-contain" />
      ) : null}
      {block.title ? <p className="text-center font-semibold">{block.title}</p> : null}
      {block.intro ? <p className="text-center text-sm opacity-80">{block.intro}</p> : null}
      {block.fields.map((f, i) => {
        const name = `f${i}`;
        const field =
          f.type === "textarea" ? (
            <textarea name={name} required={f.required} rows={3} placeholder={f.placeholder} className={input} />
          ) : f.type === "select" ? (
            <select name={name} required={f.required} defaultValue="" className={input}>
              <option value="" disabled>
                {f.placeholder || "Selecione..."}
              </option>
              {f.options.map((o, oi) => (
                <option key={oi} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ) : f.type === "radio" ? (
            <div className="flex flex-col gap-1.5">
              {f.options.map((o, oi) => (
                <label key={oi} className="flex items-center gap-2 font-normal">
                  <input type="radio" name={name} value={o} required={f.required} />
                  {o}
                </label>
              ))}
            </div>
          ) : f.type === "checkbox" ? (
            <div className="flex flex-col gap-1.5">
              {f.options.map((o, oi) => (
                <label key={oi} className="flex items-center gap-2 font-normal">
                  <input type="checkbox" name={name} value={o} />
                  {o}
                </label>
              ))}
            </div>
          ) : (
            <input
              name={name}
              required={f.required}
              placeholder={f.placeholder}
              type={
                f.type === "email" ? "email" : f.type === "phone" ? "tel" : f.type === "number" ? "number" : f.type === "date" ? "date" : "text"
              }
              className={input}
            />
          );
        const title = (
          <span className="font-medium">
            {f.label}
            {f.required ? " *" : ""}
          </span>
        );
        // A group of radios/checkboxes can't sit inside one <label>.
        return f.type === "radio" || f.type === "checkbox" ? (
          <div key={i} className="flex flex-col gap-1 text-sm">
            {title}
            {field}
          </div>
        ) : (
          <label key={i} className="flex flex-col gap-1 text-sm">
            {title}
            {field}
          </label>
        );
      })}
      <button type="submit" disabled={state === "sending"} className={buttonClassName}>
        {block.buttonText || "Enviar"}
      </button>
      <ConsentNote owner={owner} purpose="responder ao que você enviou" />
    </form>
  );
}
