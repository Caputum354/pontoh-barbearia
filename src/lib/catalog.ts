import { getCatalog as fetchCatalog, hasPanel, type SiteBanner } from "./panel-api";
import { defaultWeek, groupHours, hoursSummary, quimicas, services, team, type HoursRow, type Service } from "./site";
import { fmtMoney } from "./time";

const LOGO = "/img/pontoh-logo-dourado.png";

export type SitePlan = { id: number; name: string; description: string | null; price: string; items: { name: string; qty: number }[] };
export type SiteProduct = { id: number; name: string; category: string | null; description: string | null; price: string; img: string | null; soldOut: boolean };

/** Serviços e equipe mostrados no site: vêm do painel; se ele não responder, usa os dados fixos de site.ts. */
type SiteCatalog = {
  services: Service[];
  quimicas: Service[];
  team: { name: string; img: string }[];
  hours: HoursRow[];
  hoursText: string;
  banner: SiteBanner | null;
  products: SiteProduct[];
  plans: SitePlan[];
};

export async function getCatalog(): Promise<SiteCatalog> {
  const fallback = { services, quimicas, team, hours: groupHours(defaultWeek), hoursText: hoursSummary(defaultWeek), banner: null, products: [], plans: [] };
  if (!hasPanel) return fallback;
  try {
    const c = await fetchCatalog();
    const toSite = (s: (typeof c.services)[number]): Service => ({
      name: s.name,
      time: s.showDuration ? `${s.duration} min` : undefined,
      price: fmtMoney(s.price),
      img: s.img ?? LOGO,
    });
    return {
      services: c.services.filter((s) => s.category === "servico").map(toSite),
      quimicas: c.services.filter((s) => s.category === "quimica").map(toSite),
      team: c.barbers.map((b) => ({ name: b.name, img: b.img ?? LOGO })),
      hours: groupHours(c.hours?.length ? c.hours : defaultWeek),
      hoursText: hoursSummary(c.hours?.length ? c.hours : defaultWeek),
      banner: c.banner ?? null,
      plans: (c.plans ?? []).map((p) => ({ id: p.id, name: p.name, description: p.description, price: fmtMoney(p.price), items: p.items })),
      products: (c.products ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        description: p.description,
        price: fmtMoney(p.price),
        img: p.imageId ? `/api/produto/${p.imageId}` : null,
        soldOut: p.soldOut,
      })),
    };
  } catch (err) {
    console.error("catálogo: usando dados fixos", err);
    return fallback;
  }
}
