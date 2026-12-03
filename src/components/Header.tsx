"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { bookingHref } from "@/lib/site";
import { btnPrimary } from "./ui";

const links = [
  { label: "Serviços", href: "#servicos" },
  { label: "Produtos", href: "#produtos" },
  { label: "Clube", href: "#clube" },
  { label: "Equipe", href: "#equipe" },
  { label: "Trabalhos", href: "#trabalhos" },
  { label: "Onde estamos", href: "#onde" },
];

export default function Header({ hasProducts = false }: { hasProducts?: boolean }) {
  const items = links.filter((l) => hasProducts || l.href !== "#produtos");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || open;

  return (
    <header
      data-site-header
      data-hero-fade
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-500 ${
        solid ? "border-line bg-ink/85 backdrop-blur-md" : "border-transparent"
      }`}
    >
      <nav aria-label="Principal" className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-6 py-3">
        <a href="#topo" className="flex items-center gap-3 text-cream no-underline">
          <Image src="/img/pontoh-logo-dourado.png" alt="Ponto.H Barbearia" width={46} height={46} priority className="h-[46px] w-[46px]" />
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-xl font-semibold tracking-[0.18em]">
              PONTO<span className="text-gold">.</span>H
            </span>
            <span className="mt-1 text-[10px] font-semibold tracking-[0.42em] text-mute">BARBEARIA</span>
          </span>
        </a>

        <ul className="hidden items-center gap-8 text-[13px] font-semibold uppercase tracking-[0.14em] xl:flex">
          {items.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="whitespace-nowrap text-cream transition-colors hover:text-gold-hi">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a href={bookingHref()} className={`${btnPrimary} px-5 sm:px-7`} data-magnetic>
            Agendar<span className="hidden sm:inline"> horário</span>
          </a>
          <button
            type="button"
            className="grid h-12 w-12 place-items-center rounded-full border border-line-2 text-cream xl:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div id="menu-mobile" className="border-t border-line xl:hidden">
          <ul className="mx-auto flex max-w-[1240px] flex-col px-6 py-4">
            {items.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center border-b border-line font-display text-2xl font-semibold uppercase tracking-wide text-cream"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="pt-5">
              <a href={bookingHref()} className={`${btnPrimary} w-full`}>
                Agendar horário
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
