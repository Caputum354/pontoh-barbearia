"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { bookingHref, contactHref, fmtHour, instagramHref, mapsHref, SITE, type HoursRow } from "@/lib/site";
import { nowMinutes, todayLocal, weekdayOf } from "@/lib/time";
import { btnGhost, btnPrimary } from "./ui";

// Horários, com o dia de hoje destacado e o aviso de aberto/fechado calculado no navegador.
export default function Visit({ hours }: { hours: HoursRow[] }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  // Sempre no fuso da barbearia, mesmo que o visitante esteja em outro.
  const today = now ? weekdayOf(todayLocal(now)) : undefined;
  const minute = now ? nowMinutes(now) : 0;
  const todayRow = hours.find((h) => today !== undefined && h.days.includes(today));
  const isOpen = !!todayRow?.open && minute >= todayRow.openMin && minute < todayRow.closeMin;

  return (
    <section id="onde" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto flex max-w-[1240px] flex-wrap gap-14 px-6 py-24 md:py-32">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-8">
          <div>
            <p data-reveal className="eyebrow mb-4">
              Estamos te esperando
            </p>
            <h2 data-split className="headline text-[clamp(44px,6.4vw,84px)]">
              Horários de <span className="text-gold-grad">atendimento</span>
            </h2>
          </div>

          {/* Sempre no HTML (o horário só é conhecido no navegador), para não pular o layout. */}
          <p className="flex min-h-5 items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em]" aria-live="polite">
            {now && (
              <>
                <span className={`h-2.5 w-2.5 rounded-full ${isOpen ? "bg-gold shadow-[0_0_12px_#D4A84B]" : "bg-line-2"}`} aria-hidden="true" />
                {isOpen ? `Aberto agora · até ${fmtHour(todayRow!.closeMin)}` : "Fechado agora"}
              </>
            )}
          </p>

          <dl data-stagger className="max-w-[460px] overflow-hidden rounded-2xl border border-line">
            {hours.map((h) => {
              const isToday = h === todayRow;
              return (
                <div key={h.label} className={`flex items-center justify-between gap-4 border-b border-line px-6 py-5 last:border-b-0 ${isToday ? "bg-ink-2" : ""}`}>
                  <dt className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.1em] text-mute">
                    {h.label}
                    {isToday && <span className="rounded-full border border-gold/60 px-2 py-0.5 text-[10px] tracking-[0.2em] text-gold">Hoje</span>}
                  </dt>
                  <dd className="whitespace-nowrap font-display text-[22px] font-semibold">
                    {h.open ? `${fmtHour(h.openMin)} às ${fmtHour(h.closeMin)}` : "Fechado"}
                  </dd>
                </div>
              );
            })}
          </dl>

          <div data-reveal className="flex items-start gap-3 text-[17px] leading-relaxed">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D4A84B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none">
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            <span>
              {SITE.address}
              <br />
              <span className="text-mute">{SITE.district || "[Bairro, Cidade — UF]"}</span>
            </span>
          </div>

          <div data-reveal className="flex flex-wrap gap-3">
            <a href={bookingHref()} className={btnPrimary} data-magnetic>
              Agendar horário
            </a>
            {SITE.whatsapp && (
              <a href={contactHref("Olá! Vim pelo site da Ponto.H.")} target="_blank" rel="noopener" className={btnGhost}>
                WhatsApp
              </a>
            )}
            <a href={instagramHref} target="_blank" rel="noopener" className={btnGhost}>
              Instagram
            </a>
          </div>
        </div>

        <a
          data-reveal
          href={mapsHref}
          target="_blank"
          rel="noopener"
          className="group relative flex min-h-[420px] min-w-0 flex-[1_1_440px] flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border border-line bg-ink-2 p-10 text-center"
        >
          <div aria-hidden="true" className="stripe absolute inset-x-0 top-0 h-2.5" />
          <div aria-hidden="true" className="stripe absolute inset-x-0 bottom-0 h-2.5" />
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(212,168,75,0.14),transparent)] transition-opacity duration-700 group-hover:opacity-100 opacity-60" />
          <Image src="/img/pontoh-logo-dourado.png" alt="" width={180} height={180} className="relative transition-transform duration-700 group-hover:scale-105" />
          <span className="relative headline text-3xl font-semibold tracking-[0.04em]">Como chegar</span>
          <span className="relative inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold">
            Abrir no Google Maps
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="transition-transform duration-500 group-hover:translate-x-1">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </a>
      </div>
    </section>
  );
}
