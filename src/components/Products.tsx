"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SiteProduct } from "@/lib/catalog";
import { contactHref } from "@/lib/site";
import { btnGhost } from "./ui";

const LOGO = "/img/pontoh-logo-dourado.png";

const arrow =
  "grid h-12 w-12 place-items-center rounded-full border border-line-2 text-xl text-cream transition-[border-color,color,opacity] hover:border-gold hover:text-gold-hi disabled:pointer-events-none disabled:opacity-30";

/** Vitrine de produtos cadastrados no painel (Produtos → "Mostrar no site"), com rolagem para o lado. Some quando não há nenhum. */
export default function Products({ products }: { products: SiteProduct[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  // Liga/desliga as setas conforme a posição da rolagem.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (!products.length) return null;
  return (
    <section id="produtos" aria-labelledby="produtos-titulo" className="mx-auto max-w-[1240px] scroll-mt-20 px-6 pb-24 md:pb-32">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p data-reveal className="eyebrow mb-4">
            Leve o cuidado pra casa
          </p>
          <h2 id="produtos-titulo" data-split className="headline text-[clamp(40px,5.6vw,76px)]">
            Nossos <span className="text-gold-grad">produtos</span>
          </h2>
        </div>
        <div className="flex flex-col items-start gap-5 md:items-end">
          <p data-reveal className="max-w-[340px] leading-relaxed text-mute md:text-right">
            Os mesmos produtos que usamos na cadeira. Compre na barbearia ou peça pelo WhatsApp.
          </p>
          {(!edge.start || !edge.end) && (
            <div className="hidden gap-3 md:flex">
              <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Produtos anteriores" className={arrow}>
                ←
              </button>
              <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Mais produtos" className={arrow}>
                →
              </button>
            </div>
          )}
        </div>
      </div>

      <ul
        ref={track}
        data-stagger
        aria-label="Produtos (arraste para o lado para ver mais)"
        className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto overscroll-x-contain px-6 pb-2 md:gap-6"
      >
        {products.map((p) => (
          <li key={p.id} className="flex w-[58vw] max-w-[280px] flex-none snap-start flex-col sm:w-[240px] lg:w-[270px]">
            <div className="relative aspect-square overflow-hidden rounded-[18px] border border-line-2 bg-ink-3">
              {p.img ? (
                <Image src={p.img} alt={p.name} fill unoptimized sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="object-cover" />
              ) : (
                <div className="grid h-full place-items-center">
                  <Image src={LOGO} alt="" width={96} height={96} className="opacity-40" />
                </div>
              )}
              {p.soldOut && (
                <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-cream-2">
                  Esgotado
                </span>
              )}
            </div>
            {p.category && <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-mute">{p.category}</p>}
            <h3 className={`headline ${p.category ? "mt-1" : "mt-4"} text-[18px] font-semibold tracking-[0.03em] [overflow-wrap:anywhere] sm:text-[19px] md:text-[22px]`}>{p.name}</h3>
            {p.description && <p className="mt-1.5 line-clamp-3 text-[14px] leading-relaxed text-mute">{p.description}</p>}
            <p className="headline mt-2 text-[22px] font-semibold text-gold md:text-[24px]">{p.price}</p>
            {!p.soldOut && (
              <a
                href={contactHref(`Olá! Tenho interesse no produto ${p.name} (${p.price}).`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Pedir ${p.name} pelo WhatsApp`}
                className={`${btnGhost} mt-4 min-h-11 w-full whitespace-nowrap px-3 text-[12px] sm:w-auto sm:self-start sm:px-5`}
              >
                Quero este
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
