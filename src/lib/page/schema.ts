import { z } from "zod";

// No `new Function` code generation: zod would probe for it in the browser,
// which the Content-Security-Policy reports as a violation (next.config.ts).
z.config({ jitless: true });

// A page is one JSON document: profile header + typed blocks + theme.
// The editor saves it as a draft; publishing copies it to the public version.
// Fields added after launch have defaults, so pages saved earlier still parse.

export const SOCIAL_PLATFORMS = [
  "instagram",
  "tiktok",
  "youtube",
  "facebook",
  "x",
  "linkedin",
  "threads",
  "pinterest",
  "spotify",
  "whatsapp",
  "telegram",
  "email",
  "website",
] as const;

export const socialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  url: z.string().max(500),
});

const blockBase = {
  id: z.string().min(1).max(64),
  enabled: z.boolean(),
  // Which audience sees this block in the "experience" premium design that
  // has a "Sou paciente / Sou dentista"-style toggle. Absent = everyone.
  audience: z.enum(["all", "a", "b"]).optional(),
};

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
// Empty means "use the theme's accent".
const optionalColor = z.union([color, z.literal("")]).default("");

export const LINK_DISPLAYS = ["button", "banner", "card"] as const;
export const HEADING_STYLES = ["plain", "divider", "section", "display", "badge"] as const;
export const TEXT_STYLES = ["plain", "quote", "footer"] as const;

export const linkBlockSchema = z.object({
  ...blockBase,
  type: z.literal("link"),
  title: z.string().max(120),
  url: z.string().max(2000),
  imageUrl: z.string().max(1000).default(""),
  // Optional icon/logo shown next to the button text (e.g. iFood, WhatsApp).
  // Shown whole, never cropped. Empty = no icon.
  icon: z.string().max(1000).default(""),
  highlight: z.boolean().default(false),
  // Banner: image behind the text. Card: label, title, subtitle and an arrow.
  display: z.enum(LINK_DISPLAYS).default("button"),
  label: z.string().max(40).default(""),
  subtitle: z.string().max(200).default(""),
  buttonText: z.string().max(40).default(""),
  accent: optionalColor,
  // Per-button background colour for the "Clássico" layout ("" = default).
  buttonColor: optionalColor,
  // "Destaque" banner: darken the background image so the text reads well.
  // On by default; the owner can turn it off to show the image clean.
  bannerShade: z.boolean().default(true),
  // Vertical framing of the banner background image (0 = top, 100 = bottom).
  imagePosY: z.number().min(0).max(100).default(50),
});

export const headingBlockSchema = z.object({
  ...blockBase,
  type: z.literal("heading"),
  text: z.string().max(120),
  style: z.enum(HEADING_STYLES).default("plain"),
});

export const textBlockSchema = z.object({
  ...blockBase,
  type: z.literal("text"),
  text: z.string().max(4000),
  style: z.enum(TEXT_STYLES).default("plain"),
  title: z.string().max(200).default(""),
});

export const statsBlockSchema = z.object({
  ...blockBase,
  type: z.literal("stats"),
  items: z.array(z.object({ value: z.string().max(20), label: z.string().max(60) })).max(6),
});

export const youtubeBlockSchema = z.object({
  ...blockBase,
  type: z.literal("youtube"),
  url: z.string().max(500),
});

export const spotifyBlockSchema = z.object({
  ...blockBase,
  type: z.literal("spotify"),
  url: z.string().max(500),
});

export const faqBlockSchema = z.object({
  ...blockBase,
  type: z.literal("faq"),
  title: z.string().max(120),
  items: z
    .array(z.object({ question: z.string().max(300), answer: z.string().max(2000) }))
    .max(30),
});

export const countdownBlockSchema = z.object({
  ...blockBase,
  type: z.literal("countdown"),
  title: z.string().max(120),
  endsAt: z.string().max(40),
});

export const subscribeBlockSchema = z.object({
  ...blockBase,
  type: z.literal("subscribe"),
  title: z.string().max(120),
  buttonText: z.string().max(40),
  collectPhone: z.boolean(),
  thankYouMessage: z.string().max(300),
});

export const whatsappBlockSchema = z.object({
  ...blockBase,
  type: z.literal("whatsapp"),
  phone: z.string().max(30),
  message: z.string().max(500),
  buttonText: z.string().max(60),
});

export const imageBlockSchema = z.object({
  ...blockBase,
  type: z.literal("image"),
  imageUrl: z.string().max(1000),
  alt: z.string().max(200),
  url: z.string().max(2000),
});

export const productBlockSchema = z.object({
  ...blockBase,
  type: z.literal("product"),
  label: z.string().max(40).default(""),
  title: z.string().max(120),
  description: z.string().max(500),
  price: z.string().max(40),
  imageUrl: z.string().max(1000),
  buttonText: z.string().max(40),
  url: z.string().max(2000),
  // Sell with Stripe (beta): charges the buyer on the creator's connected
  // Stripe account. amountCents is the price in centavos used for the charge.
  payWithStripe: z.boolean().default(false),
  amountCents: z.number().int().min(0).max(100_000_000).default(0),
});

export const mapBlockSchema = z.object({
  ...blockBase,
  type: z.literal("map"),
  title: z.string().max(120),
  address: z.string().max(300),
});

// Scheduling: embeds (or links to) the owner's own Google Calendar appointment
// page or Calendly, so a visitor books a time that lands in the owner's
// calendar. We never store availability — the provider's page is live.
export const scheduleBlockSchema = z.object({
  ...blockBase,
  type: z.literal("schedule"),
  title: z.string().max(120).default("Agende um horário"),
  description: z.string().max(300).default(""),
  url: z.string().max(2000).default(""),
  buttonText: z.string().max(40).default("Agendar horário"),
  // "reveal": a button that opens the calendar in place on click (default).
  // "inline": the calendar is always embedded. "button": opens in a new tab.
  display: z.enum(["reveal", "inline", "button"]).default("reveal"),
});

export const contactBlockSchema = z.object({
  ...blockBase,
  type: z.literal("contact"),
  name: z.string().max(80),
  company: z.string().max(80),
  phone: z.string().max(30),
  email: z.string().max(120),
  buttonText: z.string().max(40),
});

// A grid of photos (optionally each linking somewhere).
export const galleryBlockSchema = z.object({
  ...blockBase,
  type: z.literal("gallery"),
  title: z.string().max(120).default(""),
  // Grid of squares, or a horizontal carousel strip.
  display: z.enum(["grid", "carousel"]).default("grid"),
  items: z
    .array(z.object({ imageUrl: z.string().max(1000), url: z.string().max(2000).default("") }))
    .max(9),
});

// A grid (or carousel) of videos that play in place, each with a poster.
export const videosBlockSchema = z.object({
  ...blockBase,
  type: z.literal("videos"),
  title: z.string().max(120).default(""),
  display: z.enum(["grid", "carousel"]).default("grid"),
  items: z
    .array(z.object({ url: z.string().max(1000), poster: z.string().max(1000).default("") }))
    .max(9),
});

// A multi-field form (WhatsForm style): the visitor fills it in and, on
// submit, the answers open a pre-filled WhatsApp chat with `whatsapp`. The
// answers are also saved to the panel.
export const FORM_FIELD_TYPES = [
  "text",
  "email",
  "phone",
  "number",
  "date",
  "textarea",
  "select",
  "radio",
  "checkbox",
  "rating",
  // Display-only blocks (no answer collected).
  "header",
  "image",
  "video",
] as const;
export { FORM_DISPLAY_TYPES } from "./constants";
export const formFieldSchema = z.object({
  label: z.string().max(200),
  type: z.enum(FORM_FIELD_TYPES).default("text"),
  // "Legenda": short description shown under the question.
  description: z.string().max(1000).default(""),
  required: z.boolean().default(false),
  placeholder: z.string().max(120).default(""),
  // Image/video URL for display blocks.
  mediaUrl: z.string().max(1000).default(""),
  options: z.array(z.string().max(120)).max(20).default([]),
  // "Adicionar opção 'Outra'": a free-text option on radio/checkbox.
  allowOther: z.boolean().default(false),
  // Date field: only a date, or date + time.
  datePickerMode: z.enum(["date", "datetime"]).default("date"),
});
export const formBlockSchema = z.object({
  ...blockBase,
  type: z.literal("form"),
  logoUrl: z.string().max(1000).default(""),
  title: z.string().max(120).default(""),
  intro: z.string().max(500).default(""),
  whatsapp: z.string().max(30).default(""),
  buttonText: z.string().max(40).default("Enviar"),
  thankYouMessage: z.string().max(300).default("Recebemos suas respostas. Obrigado!"),
  fields: z.array(formFieldSchema).max(20).default([]),
});

export const blockSchema = z.discriminatedUnion("type", [
  linkBlockSchema,
  headingBlockSchema,
  textBlockSchema,
  youtubeBlockSchema,
  spotifyBlockSchema,
  faqBlockSchema,
  countdownBlockSchema,
  subscribeBlockSchema,
  whatsappBlockSchema,
  imageBlockSchema,
  productBlockSchema,
  mapBlockSchema,
  scheduleBlockSchema,
  contactBlockSchema,
  statsBlockSchema,
  galleryBlockSchema,
  videosBlockSchema,
  formBlockSchema,
]);

export const BUTTON_SHAPES = ["square", "rounded", "pill"] as const;
export const BUTTON_STYLES = ["fill", "outline", "soft"] as const;
export const FONTS = ["sans", "serif", "mono", "rounded", "elegant", "condensed", "tech"] as const;
export const LAYOUTS = ["classic", "cover", "card", "hero", "name", "poster", "blank", "band", "cutout", "fullscreen", "portrait", "capacheia"] as const;
export const BACKGROUND_TYPES = ["solid", "gradient", "image"] as const;
export const AVATAR_SHAPES = ["circle", "rounded", "square"] as const;
export const SOCIAL_STYLES = ["icons", "pills"] as const;
// The "site" family: full landing-style models that share the same parts and
// editor (src/components/page-view/site). Each id is one visual design.
export const SITE_DESIGNS = ["natal", "natalarte", "nautica", "neon", "morada", "reforma", "obra", "atelier", "forja", "rota", "patinha", "casapet", "vetta", "lume", "vigor", "aurea", "navalha", "pele", "arena", "ambiente", "optikal"] as const;
// Vita premium designs: when set, the page is drawn by that template's own
// layout (src/components/page-view/PremiumView.tsx) instead of the theme.
export const PREMIUM_DESIGNS = ["", "authority", "spotlight", "ecosystem", "catalog", "experience", "store", "lookbook", "mosaic", "dropz", "promo", "menu", "bistro", "bar", "casa", "clinic", ...SITE_DESIGNS] as const;

export const themeSchema = z.object({
  layout: z.enum(LAYOUTS),
  font: z.enum(FONTS),
  background: color,
  text: color,
  buttonBackground: color,
  buttonText: color,
  buttonShape: z.enum(BUTTON_SHAPES),
  buttonStyle: z.enum(BUTTON_STYLES),
  buttonShadow: z.boolean().default(false),
  backgroundType: z.enum(BACKGROUND_TYPES).default("solid"),
  background2: color.default("#d6d3d1"),
  backgroundImageUrl: z.string().max(1000).default(""),
  avatarShape: z.enum(AVATAR_SHAPES).default("circle"),
  socialStyle: z.enum(SOCIAL_STYLES).default("icons"),
  // Highlights: banner labels, stats, section titles. Headings can use their own font.
  accent: color.default("#3b6ef5"),
  headingFont: z.enum(["same", ...FONTS]).default("same"),
  premium: z.enum(PREMIUM_DESIGNS).default(""),
  // "site" family, optional (empty = the design's own look): colour of the
  // cards and contrasting bands, colour of the text on the buttons, and a
  // shape for the model's buttons.
  surface: optionalColor,
  accentText: optionalColor,
  siteButtonShape: z.enum(["", ...BUTTON_SHAPES]).default(""),
});

// Page texts only the premium designs use.
export const premiumFieldsSchema = z.object({
  // Top of the Presença/Ecossistema header: show the logo, the name, or nothing.
  header: z.enum(["logo", "name", "none"]).default("logo"),
  siteLabel: z.string().max(40).default("MEU SITE"),
  siteUrl: z.string().max(2000).default(""),
  coverX: z.number().min(0).max(100).default(65),
  coverY: z.number().min(0).max(100).default(50),
  sectionTitle: z.string().max(60).default("ECOSSISTEMA"),
  quote: z.string().max(200).default(""),
  about: z.string().max(1000).default(""),
  heading: z.string().max(240).default(""),
  contactLabel: z.string().max(60).default("Fale comigo"),
  email: z.string().max(120).default(""),
  footer: z.string().max(80).default(""),
  privacyUrl: z.string().max(2000).default(""),
  termsUrl: z.string().max(2000).default(""),
  // "experience" design: a line under the logo, a credential line, and the
  // two audience-toggle labels.
  tagline: z.string().max(120).default(""),
  credential: z.string().max(80).default(""),
  audienceA: z.string().max(40).default("Sou paciente"),
  audienceB: z.string().max(40).default("Sou dentista"),
  // "store" design (e-commerce / Black Friday): an auto-rotating hero
  // carousel, a highlighted promo card, a "new drop" feature card and a
  // size-help card. The product grid below comes from the page's product
  // blocks. Every list defaults to empty; the template ships the samples.
  heroPill: z.string().max(40).default("Black Antecipada"),
  heroPillUrl: z.string().max(2000).default(""),
  // Cover height in px (0 = the design's default) and how many seconds each
  // image shows when several are added (auto-rotating cover).
  coverHeight: z.number().int().min(0).max(900).default(0),
  heroSeconds: z.number().int().min(1).max(30).default(4),
  // Cover media type: "image" uses heroSlides (single or auto-rotating
  // carousel); "video" plays the heroVideos list, rotating between them.
  heroType: z.enum(["image", "video"]).default("image"),
  heroVideos: z.array(z.string().max(1000)).max(8).default([]),
  // Framing of the cover image(s): object-position as percentages.
  heroPosX: z.number().int().min(0).max(100).default(50),
  heroPosY: z.number().int().min(0).max(100).default(50),
  // Hide the brand name text on the cover (e.g. when a logo is enough).
  hideName: z.boolean().default(false),
  // Bar cover: keep the bottom corners of the cover square instead of rounded.
  heroSquareBottom: z.boolean().default(false),
  // Section ids (premium:*) the owner turned off, hidden from the page.
  hiddenParts: z.array(z.string().max(40)).max(30).default([]),
  // Custom order of the model's parts (premium:* ids). Empty = the model's
  // own default layout (so existing pages are never changed); once the owner
  // drags a part, this holds the chosen order and the page follows it.
  partOrder: z.array(z.string().max(40)).max(30).default([]),
  // Profissional can hide the model footer (the owner name + copyright line).
  hideFooter: z.boolean().default(false),
  // "clinic" design: the days the professional sees patients, one chip each.
  hours: z
    .array(
      z.object({
        label: z.string().max(90).default(""),
        time: z.string().max(20).default(""),
        highlight: z.boolean().default(false),
        closed: z.boolean().default(false),
      }),
    )
    .max(7)
    .default([]),
  heroSlides: z
    .array(
      z.object({
        imageUrl: z.string().max(1000).default(""),
        headline: z.string().max(80).default(""),
        productLabel: z.string().max(20).default("NA TELA"),
        productName: z.string().max(60).default(""),
        priceFrom: z.string().max(20).default(""),
        price: z.string().max(20).default(""),
        url: z.string().max(2000).default(""),
      }),
    )
    .max(6)
    .default([]),
  promoBadge: z.string().max(80).default("1ª COMPRA"),
  promoDiscount: z.string().max(20).default("15% OFF"),
  promoNote: z.string().max(80).default(""),
  promoButton: z.string().max(30).default("ATIVAR"),
  promoUrl: z.string().max(2000).default(""),
  // Coupon code revealed and copied when the promo button is tapped. Empty =
  // the button just links to promoUrl.
  promoCode: z.string().max(30).default(""),
  benefits: z.array(z.string().max(30)).max(4).default([]),
  featureLabel: z.string().max(60).default("LANÇAMENTO"),
  featureTitle: z.string().max(100).default(""),
  featureTags: z.array(z.string().max(20)).max(5).default([]),
  featureImageUrl: z.string().max(1000).default(""),
  featureUrl: z.string().max(2000).default(""),
  featureColors: z.array(z.string().max(20)).max(8).default([]),
  sizeTitle: z.string().max(60).default("Não sabe seu tamanho?"),
  sizes: z.array(z.string().max(6)).max(10).default([]),
  sizeActive: z.string().max(6).default(""),
  sizeImageUrl: z.string().max(1000).default(""),
  navLinks: z
    .array(z.object({ label: z.string().max(20), url: z.string().max(2000).default("") }))
    .max(6)
    .default([]),
  // "site" family: titles and texts of the parts the older designs don't have.
  // The cover photo has no background (a cut-out): designs with a giant word
  // let the word show behind it instead of fading the photo edges.
  heroCutout: z.boolean().default(false),
  navTitle: z.string().max(60).default(""),
  aboutTitle: z.string().max(240).default(""),
  aboutImageUrl: z.string().max(1000).default(""),
  catalogLabel: z.string().max(60).default(""),
  catalogTitle: z.string().max(160).default(""),
  linksLabel: z.string().max(60).default(""),
  linksTitle: z.string().max(160).default(""),
  hoursTitle: z.string().max(80).default(""),
  hoursNote: z.string().max(80).default(""),
  ctaTitle: z.string().max(160).default(""),
  ctaText: z.string().max(300).default(""),
  ctaButton: z.string().max(40).default(""),
  // Own link of the closing button. null = the cover's main button link
  // (pages made before this field keep working the same).
  ctaUrl: z.string().max(2000).nullable().default(null),
  // "See all" button under the showcase. null = the cover's second button
  // (as before); "" hides it.
  catalogButton: z.string().max(40).nullable().default(null),
  catalogUrl: z.string().max(2000).nullable().default(null),
  // Buttons the owner adds freely (the "Botões" part of the site family).
  extraButtons: z
    .array(
      z.object({
        label: z.string().max(40).default(""),
        url: z.string().max(2000).default(""),
        style: z.enum(["fill", "outline"]).default("fill"),
      }),
    )
    .max(8)
    .default([]),
});

export const PREMIUM_DEFAULTS = premiumFieldsSchema.parse({});

// An account id from another service: letters, digits, hyphen and underscore.
const integrationId = z
  .string()
  .max(40)
  .regex(/^[A-Za-z0-9_-]*$/)
  .default("");

export const pageDocSchema = z.object({
  version: z.literal(1),
  profile: z.object({
    name: z.string().max(80),
    bio: z.string().max(300),
    avatarUrl: z.string().max(1000),
    coverUrl: z.string().max(1000),
    // Video cover (mp4/webm). When set, the cover/hero/poster layouts play it
    // in place of the cover image; coverUrl (or the avatar) is its poster.
    coverVideo: z.string().max(1000).default(""),
    // Cover type chooser (simple layouts): "image" uses coverUrl; "carousel"
    // rotates coverImages; "video" rotates coverVideos. Backward compatible —
    // existing pages default to "image" and still honour coverVideo.
    coverType: z.enum(["image", "carousel", "video"]).default("image"),
    // Carousel images, each with its own framing (object-position %). Old
    // pages stored plain strings; they are coerced to { url } here.
    coverImages: z
      .array(
        z.preprocess(
          (v) => (typeof v === "string" ? { url: v } : v),
          z.object({
            url: z.string().max(1000).default(""),
            x: z.number().int().min(0).max(100).default(50),
            y: z.number().int().min(0).max(100).default(50),
          }),
        ),
      )
      .max(8)
      .default([]),
    coverVideos: z.array(z.string().max(1000)).max(8).default([]),
    coverSeconds: z.number().int().min(1).max(30).default(4),
    // Framing of the single cover image (image type), as object-position %.
    coverPosX: z.number().int().min(0).max(100).default(50),
    coverPosY: z.number().int().min(0).max(100).default(50),
    // Zoom of the image inside the cover band, in % (100 = fills it, more =
    // closer, cropping the edges). Values under 100 come from an earlier
    // version, where they shrank the band: they are read as its width.
    coverScale: z.number().int().min(40).max(200).default(100),
    // Height of the cover band relative to its format, in % (100 = the
    // format's own height; less = shorter, more = taller). Not used by the
    // "original" format, whose height follows the image.
    coverTall: z.number().int().min(40).max(160).default(100),
    // How much of the page width the cover band takes, in %.
    coverWidth: z.number().int().min(40).max(100).default(100),
    // Breathing room around the cover: with it the cover sits inside the page
    // like a card; without it, it touches the top (and the sides at 100%).
    coverGap: z.boolean().default(false),
    // Cover banner look (classic/card layouts): height in px, rounded bottom
    // corners, and a fade into the page background to soften the edge.
    coverHeight: z.number().int().min(120).max(900).default(420),
    coverRounded: z.boolean().default(true),
    coverShade: z.boolean().default(false),
    // How the cover image fits: "cover" fills the banner (may crop), "contain"
    // shows the whole image at its natural height (never cropped).
    coverFit: z.enum(["cover", "contain"]).default("cover"),
    // Cover shape preset (consistent on phone and computer because it uses an
    // aspect ratio, not a fixed pixel height).
    // "original" follows the image's own proportion, so nothing is cropped.
    coverFormat: z.enum(["horizontal", "vertical", "full", "original"]).default("vertical"),
    // Shown in the Presença/Ecossistema header in place of the name text.
    logo: z.string().max(1000).default(""),
    verified: z.boolean().default(false),
    // Hide the profile photo/logo on the public page (the circle at the top).
    hideAvatar: z.boolean().default(false),
    // Hide the name text on the public page (e.g. when the cover/logo is enough).
    hideName: z.boolean().default(false),
    // A WhatsApp number shown as a floating button on the public page.
    floatingWhatsapp: z.string().max(30).default(""),
  }),
  socials: z.array(socialLinkSchema).max(20),
  blocks: z.array(blockSchema).max(100),
  theme: themeSchema,
  premium: premiumFieldsSchema.default(PREMIUM_DEFAULTS),
  seo: z.object({
    title: z.string().max(70),
    description: z.string().max(160),
  }),
  // The owner's own measurement accounts (Profissional plan). Only the ids are
  // kept, and only characters an id can have, so nothing typed here can ever
  // reach the page as code.
  integrations: z
    .object({
      metaPixel: integrationId,
      tiktokPixel: integrationId,
      googleAnalytics: integrationId,
      clarity: integrationId,
    })
    .default({ metaPixel: "", tiktokPixel: "", googleAnalytics: "", clarity: "" }),
  // The Virtú.bio buttons around the page (logo, share, "create yours"). On by
  // default; only a plan that may remove the brand can turn them off.
  hideBrand: z.boolean().default(false),
});

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
export type SocialLink = z.infer<typeof socialLinkSchema>;
export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];
export type Theme = z.infer<typeof themeSchema>;
export type PageDoc = z.infer<typeof pageDocSchema>;
