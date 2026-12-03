import type { Metadata, Viewport } from "next";
import { Archivo, Oswald, Playfair_Display } from "next/font/google";
import "./globals.css";

const oswald = Oswald({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-oswald" });
const archivo = Archivo({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-archivo" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "Ponto.H Barbearia — Seu estilo, nossa marca.",
  description:
    "Corte, barba e cuidados com hora marcada. Escolha o barbeiro e o horário online, com confirmação na hora.",
  icons: { icon: "/img/pontoh-logo-dourado.png" },
};

export const viewport: Viewport = { themeColor: "#0B0A08" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${oswald.variable} ${archivo.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        {/* Marca que o JS está ativo antes da primeira pintura, para o GSAP revelar sem piscar. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="grain bg-ink text-cream">{children}</body>
    </html>
  );
}
