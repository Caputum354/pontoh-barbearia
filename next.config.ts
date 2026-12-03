import type { NextConfig } from "next";

const PROD = process.env.NODE_ENV === "production";

// Regras que o navegador aplica: só carrega scripts/estilos/imagens do próprio site,
// não deixa outro site abrir estas páginas dentro de um quadro, e força HTTPS.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(PROD
    ? [
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        {
          key: "Content-Security-Policy",
          value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "font-src 'self'",
            "connect-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
            "upgrade-insecure-requests",
          ].join("; "),
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  // Permite um segundo servidor de desenvolvimento com pasta própria (NEXT_DIST_DIR=.next-claude).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // O painel mora em outro projeto da Vercel; links antigos para /painel vão para lá.
  async redirects() {
    const panel = process.env.PANEL_URL;
    return panel ? [{ source: "/painel/:path*", destination: `${panel}/painel/:path*`, permanent: false }] : [];
  },
};

export default nextConfig;
