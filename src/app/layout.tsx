import type { Metadata } from "next";
import { APP_NAME, env } from "@/lib/env";
// Self-hosted display fonts used by the page themes ("Elegante", "Impacto", "Técnica").
import "@fontsource/playfair-display/latin-400.css";
import "@fontsource/playfair-display/latin-700.css";
import "@fontsource/oswald/latin-500.css";
import "@fontsource/oswald/latin-700.css";
import "@fontsource/space-mono/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
// Virtú's own UI (site + dashboard): Instrument Sans for text, Bricolage Grotesque for titles.
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/outfit";
import "@fontsource-variable/sora";
import "@fontsource-variable/inter-tight";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/barlow-condensed/latin-700-italic.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/anton/latin-400.css";
import "@fontsource/caveat/latin-600.css";
import "@fontsource/caveat/latin-700.css";
import "@fontsource-variable/fraunces";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource-variable/cinzel";
import "./premium.css";
import "./site/index.css";

// The site address comes from configuration, not from the request: reading the
// request here would force every page (the public profiles included) to be
// rebuilt on each visit instead of served from cache.
export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(env.siteUrl()),
    title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
    description: "Sua página de link na bio: links, vídeos, captação de contatos e estatísticas.",
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
