import { timingSafeEqual } from "node:crypto";

// O site não acessa o banco: tudo passa pela API do painel (servidor para servidor),
// autenticada com a chave INTEGRATION_KEY. O navegador do cliente nunca vê a chave.

const BASE = process.env.PANEL_API_URL;
const KEY = process.env.INTEGRATION_KEY;
export const hasPanel = Boolean(BASE && KEY);

export type CatalogService = {
  id: number;
  name: string;
  category: "servico" | "quimica";
  duration: number;
  showDuration: boolean;
  price: number;
  img: string | null;
};
export type CatalogBarber = { id: number; name: string; img: string | null };
export type CatalogPlan = { id: number; name: string; description: string | null; price: number; items: { name: string; qty: number }[] };
export type CatalogProduct = {
  id: number;
  name: string;
  category: string | null;
  description: string | null;
  price: number;
  imageId: number | null;
  soldOut: boolean;
};
export type Catalog = {
  services: CatalogService[];
  barbers: CatalogBarber[];
  hours?: { weekday: number; open: boolean; openMin: number; closeMin: number }[];
  banner?: SiteBanner | null;
  products?: CatalogProduct[];
  plans?: CatalogPlan[];
  /** Regra do Pix no agendamento (null/ausente = paga na barbearia). */
  payment?: PaymentRule | null;
};

export type PaymentRule = { policy: "quimicas" | "always"; mode: "full" | "deposit"; depositPct: number; minutes: number };

export type SiteBanner = {
  title: string | null;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaService: string | null;
  imageId: number | null;
  endsOn: string | null;
};

export type BookingInput = {
  serviceIds: number[];
  barberId: number;
  day: string;
  min: number;
  name: string;
  phone: string;
  optin: boolean;
};
/** Pix a pagar para confirmar o horário. */
export type BookingPix = {
  token: string;
  qrCode: string;
  qrBase64: string;
  ticketUrl: string | null;
  amount: number;
  deposit: boolean;
  deadline: string;
};
export type BookingResult =
  | { ok: true; id: number; barberName: string; serviceName: string; day: string; time: string; price: number; pix?: BookingPix }
  | { ok: false; error: string };

export type PayState = "pending" | "paid" | "expired" | "refunded";

function panelFetch(path: string, init: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = {}) {
  if (!BASE || !KEY) throw new Error("PANEL_API_URL / INTEGRATION_KEY não configuradas (veja .env.example).");
  return fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...init.headers, "x-integration-key": KEY },
    signal: AbortSignal.timeout(10_000),
  });
}

/** Serviços e barbeiros. Guardado por 10 min; o painel avisa (/api/revalidar) quando algo muda. */
export async function getCatalog(): Promise<Catalog> {
  const res = await panelFetch("/api/site/catalogo", { next: { revalidate: 600, tags: ["catalogo"] } });
  if (!res.ok) throw new Error(`catálogo: ${res.status}`);
  return res.json();
}

export async function getSlots(query: string): Promise<{ slots: { min: number; label: string }[] }> {
  const res = await panelFetch(`/api/site/horarios?${query}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`horários: ${res.status}`);
  return res.json();
}

export async function postBooking(input: BookingInput, clientIp: string | null): Promise<BookingResult> {
  const res = await panelFetch("/api/site/agendar", {
    method: "POST",
    cache: "no-store",
    headers: { "content-type": "application/json", ...(clientIp ? { "x-client-ip": clientIp } : {}) },
    body: JSON.stringify(input),
  });
  const data = (await res.json().catch(() => null)) as BookingResult | null;
  return data ?? { ok: false, error: "Não conseguimos agendar agora. Tente de novo em instantes." };
}

/** Situação do Pix do agendamento. */
export async function getPayStatus(token: string): Promise<{ state: PayState; deadline: string | null } | null> {
  const res = await panelFetch(`/api/site/pagamento?t=${encodeURIComponent(token)}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`pagamento: ${res.status}`);
  return res.json();
}

/** Imagem do banner (bytes), pedida ao painel com a chave. */
export async function getBannerImage(id: number): Promise<Response> {
  return panelFetch(`/api/site/banner-image?id=${id}`, { cache: "no-store" });
}

/** Foto de produto (bytes), pedida ao painel com a chave. */
export async function getProductImage(id: number): Promise<Response> {
  return panelFetch(`/api/site/product-image?id=${id}`, { cache: "no-store" });
}

/** Confere a chave quando é o painel que chama o site. */
export function isFromPanel(req: Request): boolean {
  if (!KEY) return false;
  const a = Buffer.from(KEY);
  const b = Buffer.from(req.headers.get("x-integration-key") ?? "");
  return a.length === b.length && timingSafeEqual(a, b);
}
