import type { Metadata, Viewport } from "next";
import { display, sans } from "@/lib/fonts";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Manu",
  description: "Dúvidas sobre o seu eletrodoméstico, respondidas pelo manual oficial, com a página citada.",
  openGraph: {
    title: "Manu · A Manu responde. Direto da fonte.",
    description: "Pergunte do seu jeito. A resposta vem do manual oficial, com o trecho e a página.",
    locale: "pt_BR",
    type: "website",
  },
};

// A barra do navegador fica na cor do fundo do tema aplicado (`--bg` em globals.css).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f6fc" },
    { media: "(prefers-color-scheme: dark)", color: "#171229" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // O script do <head> troca `data-theme` antes da primeira pintura; o servidor não sabe o tema.
    <html lang="pt-BR" data-theme="light" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
