// Dados públicos da barbearia. Tudo que o site mostra sai daqui.

export const SITE = {
  name: "Ponto.H Barbearia",
  slogan: "Seu estilo, nossa marca.", // a confirmar
  address: "Rua Antônio João de Medeiros, 68",
  district: "", // PENDENTE: "Bairro, Cidade — UF"
  instagram: "ponto.hbarbearia",
  // Só dígitos, com DDI e DDD. Usado no botão do Clube e quando a agenda online está fora do ar.
  whatsapp: "5511948434924", // +55 11 94843-4924
};

/** Página de agendamento online, já com serviço e/ou barbeiro escolhidos. */
export function bookingHref(service?: string, barber?: string): string {
  const params = new URLSearchParams();
  if (service) params.set("servico", service);
  if (barber) params.set("barbeiro", barber);
  const qs = params.toString();
  return qs ? `/agendar?${qs}` : "/agendar";
}

/** Conversa com a barbearia (WhatsApp, ou direct do Instagram enquanto não houver número). */
export function contactHref(text: string): string {
  if (SITE.whatsapp) {
    return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
  }
  return `https://ig.me/m/${SITE.instagram}`;
}

export const instagramHref = `https://www.instagram.com/${SITE.instagram}/`;

export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `Ponto.H Barbearia, ${SITE.address}${SITE.district ? `, ${SITE.district}` : ""}`,
)}`;

export type Service = { name: string; time?: string; price: string; img: string };

export const services: Service[] = [
  { name: "Corte", time: "30 min", price: "R$ 50", img: "/img/pontoh-corte.webp" },
  { name: "Barba", time: "30 min", price: "R$ 35", img: "/img/pontoh-barba.webp" },
  { name: "Barba terapia", time: "30 min", price: "R$ 45", img: "/img/pontoh-barba-terapia.webp" },
  { name: "Sobrancelha", time: "5 min", price: "R$ 10", img: "/img/pontoh-sobrancelha.webp" },
  { name: "Penteado", time: "20 min", price: "R$ 40", img: "/img/pontoh-penteado.webp" },
  { name: "Pezinho", time: "15 min", price: "R$ 20", img: "/img/pontoh-pezinho.webp" },
  { name: "Hidratação", time: "30 min", price: "R$ 30", img: "/img/pontoh-hidratacao.webp" },
  { name: "Limpeza de pele", time: "20 min", price: "R$ 40", img: "/img/pontoh-limpeza-de-pele.webp" },
];

// Duração das químicas ainda não definida.
export const quimicas: Service[] = [
  { name: "Progressiva", price: "R$ 110", img: "/img/pontoh-progressiva.webp" },
  { name: "Botox", price: "R$ 80", img: "/img/pontoh-botox.webp" },
  { name: "Luzes", price: "R$ 110", img: "/img/pontoh-luzes.webp" },
  { name: "Alisante", price: "R$ 40", img: "/img/pontoh-alisante.webp" },
  { name: "Nevou", price: "R$ 150", img: "/img/pontoh-nevou.webp" },
];

export const team = [
  { name: "Paulo", img: "/img/pontoh-barbeiro-paulo.webp" },
  { name: "Gustavo", img: "/img/pontoh-barbeiro-gustavo.webp" },
  { name: "Eduardo Guedes", img: "/img/pontoh-barbeiro-eduardo-guedes.webp" },
  { name: "Eduardo Bezerra", img: "/img/pontoh-barbeiro-eduardo-bezerra.webp" },
];

export const gallery = [
  { label: "Corte", img: "/img/pontoh-corte-hd.webp" },
  { label: "Nevou", img: "/img/pontoh-nevou-hd.webp" },
  { label: "Barba", img: "/img/pontoh-barba-hd.webp" },
  { label: "Luzes", img: "/img/pontoh-luzes-hd.webp" },
  { label: "Barba terapia", img: "/img/pontoh-barba-terapia-hd.webp" },
  { label: "Penteado", img: "/img/pontoh-penteado-hd.webp" },
  { label: "Pezinho", img: "/img/pontoh-pezinho-hd.webp" },
  { label: "Botox", img: "/img/pontoh-botox-hd.webp" },
  { label: "Alisante", img: "/img/pontoh-alisante-hd.webp" },
];

// ---------- horário de funcionamento ----------
// Vem do painel (Ajustes → Horário de funcionamento). Os valores abaixo só valem se o painel não responder.
// days: 0 = domingo … 6 = sábado. Horários em minutos desde 00:00 (540 = 9h, 1440 = meia-noite).

export type ShopDay = { weekday: number; open: boolean; openMin: number; closeMin: number };
export type HoursRow = { label: string; days: number[]; open: boolean; openMin: number; closeMin: number };

export const defaultWeek: ShopDay[] = [
  { weekday: 0, open: true, openMin: 540, closeMin: 900 },
  ...[1, 2, 3, 4, 5].map((weekday) => ({ weekday, open: true, openMin: 540, closeMin: 1200 })),
  { weekday: 6, open: true, openMin: 540, closeMin: 1080 },
];

const DAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

/** 540 → "9h" · 1230 → "20h30" · 1440 → "00h" */
export function fmtHour(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${min >= 1440 ? "00" : h}h${m ? String(m).padStart(2, "0") : ""}`;
}

/** Junta dias seguidos com o mesmo horário: "Segunda a sexta", "Sábado", "Domingo". */
export function groupHours(week: ShopDay[]): HoursRow[] {
  const order = [1, 2, 3, 4, 5, 6, 0].map((d) => week.find((w) => w.weekday === d) ?? { weekday: d, open: false, openMin: 0, closeMin: 0 });
  const rows: { days: ShopDay[] }[] = [];
  for (const d of order) {
    const last = rows[rows.length - 1]?.days;
    const prev = last?.[last.length - 1];
    if (prev && prev.open === d.open && (!d.open || (prev.openMin === d.openMin && prev.closeMin === d.closeMin))) last.push(d);
    else rows.push({ days: [d] });
  }
  return rows.map(({ days }) => {
    const names = days.map((d) => DAY_NAMES[d.weekday]);
    const label = names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} e ${names[1].toLowerCase()}` : `${names[0]} a ${names[names.length - 1].toLowerCase()}`;
    return { label, days: days.map((d) => d.weekday), open: days[0].open, openMin: days[0].openMin, closeMin: days[0].closeMin };
  });
}

/** Frase curta para o topo do site. */
export function hoursSummary(week: ShopDay[]): string {
  const open = week.filter((d) => d.open);
  if (!open.length) return "Atendimento com hora marcada";
  const from = fmtHour(Math.min(...open.map((d) => d.openMin)));
  return open.length === 7 ? `Aberto todos os dias · a partir das ${from}` : `Aberto ${open.length} dias por semana · a partir das ${from}`;
}
