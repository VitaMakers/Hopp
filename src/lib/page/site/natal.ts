import { link, product, slide, WHATS, type SiteTemplate } from "./helpers";

const A = "/assets/modelo-natal-";

export const natalTemplate: SiteTemplate = {
  design: "natal",
  id: "site-natal-montado",
  name: "Natal (montado)",
  category: "Datas",
  description: "Modelo de Natal para restaurantes e lojas: foto no topo com a tarja, cartões com neve, letras de script, chips de 'aberto', reservar, delivery, WhatsApp, cardápio por unidade e como chegar. Sem pessoas — no lugar do chef, um prato.",
  theme: { background: "#58050a", text: "#f5e0c5", accent: "#d9a85c" },
  bio: "",
  socials: [
    { platform: "whatsapp", url: WHATS },
    { platform: "instagram", url: "https://www.instagram.com/" },
  ],
  premium: {
    tagline: "COZINHA & ENCONTROS",
    heroPill: "FELIZ NATAL",
    heading: "Celebre os bons encontros",
    heroSlides: slide(A + "capa.webp"),
    benefits: [],
    featureLabel: "Sua mesa te espera",
    featureTitle: "Faça sua reserva",
    contactLabel: "Reservar",
    featureImageUrl: A + "mesa.webp",
    featureUrl: WHATS,
    catalogTitle: "Cardápio",
    catalogLabel: "Escolha seu próximo sabor",
    hoursTitle: "",
    hoursNote: "",
    hours: [],
    sectionTitle: "",
    aboutTitle: "",
    about: "",
    quote: "",
    ctaTitle: "",
    ctaText: "",
    ctaButton: "",
    footer: "",
    partOrder: ["premium:hero", "premium:feature", "premium:links", "premium:catalog", "premium:hours", "premium:text", "premium:stats", "premium:nav", "premium:promo"],
  },
  blocks: () => [
    link({ title: "Peça pelo iFood", subtitle: "Seu pedido, onde estiver", url: "https://www.ifood.com.br/", accent: "#74101a", icon: A + "ifood.webp", imageUrl: A + "caixa.webp" }),
    link({ title: "Fale com a gente", subtitle: "Estamos por aqui para ajudar", accent: "#1c3a25", imageUrl: A + "etiqueta-recorte.webp" }),
    link({ label: "Localização", title: "Veja como chegar", url: "https://maps.google.com/", accent: "#6b0b12", imageUrl: A + "porta.webp" }),
    product({ title: "Ver cardápio completo", description: "", price: "", imageUrl: "", url: WHATS }),
  ],
};

// The same Christmas page as one finished artwork with clickable buttons.
export const natalArteTemplate: SiteTemplate = {
  design: "natalarte",
  id: "site-natal",
  name: "Natal",
  category: "Datas",
  description: "Página de Natal como uma arte pronta: a imagem inteira aparece igual ao desenho, com os botões (reserva, delivery, WhatsApp, cardápio e localização) clicáveis. Você troca os links; para mudar textos e fotos, envie outra arte.",
  theme: { background: "#58050a", text: "#f5e0c5", accent: "#d9a85c" },
  bio: "",
  socials: [{ platform: "instagram", url: "https://www.instagram.com/" }],
  premium: { heroSlides: slide(A + "arte.webp"), heading: "", heroPill: "", siteLabel: "", sectionTitle: "", promoBadge: "", promoDiscount: "", featureLabel: "", contactLabel: "" },
  blocks: () => [
    link({ title: "Faça sua reserva", url: WHATS }),
    link({ title: "Peça pelo iFood", url: "https://www.ifood.com.br/" }),
    link({ title: "Fale com a gente", url: WHATS }),
    link({ title: "Cardápio", url: "https://example.com/cardapio" }),
    link({ title: "Veja como chegar", url: "https://maps.google.com/" }),
  ],
};
