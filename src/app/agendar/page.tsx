import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCatalog, type Catalog } from "@/lib/panel-api";
import { contactHref } from "@/lib/site";
import { addDays, dayParts, todayLocal } from "@/lib/time";
import BookingFlow from "./BookingFlow";

export const metadata: Metadata = {
  title: "Agendar horário · Ponto.H Barbearia",
  description: "Escolha o serviço, o barbeiro e o horário. Confirmação na hora.",
};

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export default async function AgendarPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  let catalog: Catalog | null = null;
  try {
    catalog = await getCatalog();
  } catch (err) {
    console.error("agenda indisponível", err);
  }
  const services = catalog?.services ?? [];
  const barbers = catalog?.barbers ?? [];

  const preService = sp.servico ? services.find((s) => norm(s.name) === norm(sp.servico!)) : undefined;
  const preBarber = sp.barbeiro ? barbers.find((b) => norm(b.name) === norm(sp.barbeiro!)) : undefined;

  const today = todayLocal();
  const days = Array.from({ length: 14 }, (_, i) => {
    const day = addDays(today, i);
    return { day, ...dayParts(day), label: i === 0 ? "Hoje" : i === 1 ? "Amanhã" : null };
  });

  return (
    <div className="min-h-[100svh]">
      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[880px] items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-3" aria-label="Ponto.H Barbearia, voltar ao site">
            <Image src="/img/pontoh-logo-dourado.png" alt="" width={36} height={36} priority />
            <span className="font-display text-lg font-semibold uppercase tracking-[0.06em]">Ponto.H</span>
          </Link>
          <Link href="/" className="text-xs font-semibold uppercase tracking-[0.16em] text-mute hover:text-gold-hi">
            ← Voltar ao site
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[880px] px-4 pb-40 pt-6 sm:px-5 md:pt-14">
        <p className="eyebrow mb-2">Hora marcada</p>
        <h1 className="headline mb-6 text-[clamp(36px,7vw,64px)] md:mb-10">
          Agende seu <span className="text-gold-grad">horário</span>
        </h1>
        {catalog ? (
          <BookingFlow
            services={services.map((s) => ({ id: s.id, name: s.name, category: s.category, duration: s.duration, showDuration: s.showDuration, price: s.price }))}
            barbers={barbers.map((b) => ({ id: b.id, name: b.name, img: b.img }))}
            days={days}
            initialServices={preService ? [preService.id] : []}
            initialBarber={preBarber?.id ?? null}
            payment={catalog.payment ?? null}
          />
        ) : (
          <div className="rounded-3xl border border-line bg-ink-2 p-8 text-center">
            <p className="font-semibold">A agenda online está indisponível neste momento.</p>
            <p className="mt-2 text-sm text-mute">Tente de novo em alguns minutos ou fale direto com a barbearia.</p>
            <a
              href={contactHref("Olá! Quero agendar um horário.")}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-block text-sm font-semibold uppercase tracking-[0.14em] text-gold hover:text-gold-hi"
            >
              Falar com a barbearia →
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
