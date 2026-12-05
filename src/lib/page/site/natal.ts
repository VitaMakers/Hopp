import { link, product, slide, WHATS, type SiteTemplate } from "./helpers";

const A = "/assets/modelo-natal-";

export const natalTemplate: SiteTemplate = {
  design: "natal",
  id: "site-natal",
  name: "Natal",
  category: "Datas",
  description: "Modelo de Natal para restaurantes e lojas: foto no topo com a tarja, cartões com neve, letras de script, chips de 'aberto', reservar, delivery, WhatsApp, cardápio por unidade e como chegar. Sem pessoas — no lugar do chef, um prato.",
  theme: { background: "#4c171c", text: "#f6e7d6", accent: "#e3b45e" },
  bio: "",
  socials: [
    { platform: "whatsapp", url: WHATS },
    { platform: "instagram", url: "https://www.instagram.com/" },
  ],
  premium: {
    tagline: "",
    heroPill: "MELHOR ITALIANO · BOM GOURMET 2026",
    heading: "Feliz Natal",
    heroSlides: slide(A + "prato.webp"),
    heroPosY: 42,
    benefits: ["Centro · Aberto até 23h", "Jardins · Aberto até 23h"],
    featureLabel: "Sua mesa te espera",
    featureTitle: "Reservar uma mesa",
    contactLabel: "Reservar",
    featureImageUrl: A + "roda.webp",
    featureUrl: WHATS,
    catalogTitle: "Cardápio",
    catalogLabel: "escolha a sua casa",
    hoursTitle: "Como chegar",
    hoursNote: "",
    hours: [
      { label: "Centro", time: "Rua XV, 100", highlight: false, closed: false },
      { label: "Jardins", time: "Av. das Flores, 820", highlight: false, closed: false },
    ],
    sectionTitle: "Nossa casa",
    aboutTitle: "Tradição italiana\ntodo Natal",
    about: "Massas frescas, assados e sobremesas que reúnem a família à mesa. No Natal, a nossa casa é a sua.",
    aboutImageUrl: A + "arvore.webp",
    quote: "Buon Natale",
    ctaTitle: "Buon Natale!",
    ctaText: "Garanta a sua mesa ou a sua encomenda e celebre com a gente.",
    ctaButton: "Reservar agora",
    footer: "Cantina Bella · Feliz Natal",
    partOrder: ["premium:hero", "premium:feature", "premium:links", "premium:catalog", "premium:hours", "premium:text", "premium:stats", "premium:nav", "premium:promo"],
  },
  blocks: () => [
    link({ label: "Delivery", title: "Peça agora", subtitle: "Nossas massas em casa", accent: "#9a2630", imageUrl: A + "entrega.webp" }),
    link({ label: "WhatsApp", title: "Fale com a gente", subtitle: "Dúvidas, encomendas e recados", accent: "#1f6b40" }),
    product({ title: "Centro", description: "Rua XV, 100", price: "", imageUrl: "", url: WHATS }),
    product({ title: "Jardins", description: "Av. das Flores, 820", price: "", imageUrl: "", url: WHATS }),
  ],
};
