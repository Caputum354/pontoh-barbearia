"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, splitWords, useGSAP } from "@/lib/gsap";
import { SITE, bookingHref } from "@/lib/site";
import { btnGhost, btnPrimary } from "./ui";

export default function Hero({ hoursText }: { hoursText: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const header = document.querySelector("[data-site-header]");
        const title = root.current!.querySelector("[data-hero-title]")!;
        const split = splitWords(title);

        // Abertura: a fachada "acende", o letreiro pisca e o texto sobe.
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.fromTo(
          "[data-hero-img]",
          { scale: 1.22, filter: "brightness(0.12) saturate(0.3)" },
          { scale: 1.04, filter: "brightness(1) saturate(1)", duration: 2.8, ease: "power2.out" },
        )
          .fromTo(
            "[data-hero-glow]",
            { opacity: 0 },
            { keyframes: { opacity: [0, 0.9, 0.1, 0.7, 0.2, 1] }, duration: 1.2, ease: "none" },
            0.45,
          )
          .set(title, { autoAlpha: 1 }, 0.9)
          .from(split.words, { yPercent: 115, duration: 1.15, stagger: 0.07, ease: "power4.out" }, 0.9)
          .fromTo("[data-hero-line]", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.out" }, 1.2)
          .fromTo(
            "[data-hero-fade]:not([data-hero-title])",
            { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09 },
            1.25,
          );
        if (header) tl.fromTo(header, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 1.1);

        // Ao rolar: a foto desce devagar, o texto sobe e some, a cena escurece.
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to("[data-hero-media]", { yPercent: 16, ease: "none", scrollTrigger: st });
        gsap.to("[data-hero-content]", { yPercent: -22, opacity: 0, ease: "none", scrollTrigger: { ...st, end: "80% top" } });
        gsap.to("[data-hero-shade]", { opacity: 0.85, ease: "none", scrollTrigger: st });

        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="topo" className="relative isolate h-[100svh] min-h-[640px] overflow-hidden">
      <div data-hero-media className="absolute inset-0 -z-10">
        <div data-hero-img className="absolute inset-0 will-change-transform">
          <Image
            src="/img/pontoh-equipe.webp"
            alt="Paulo, Gustavo, Eduardo Guedes e Eduardo Bezerra na porta da Ponto.H, à noite"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_32%]"
          />
        </div>
        {/* Brilho quente na altura do letreiro. */}
        <div
          data-hero-glow
          aria-hidden="true"
          className="absolute left-1/2 top-[-6%] h-[52%] w-[70%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(232,200,120,0.32),rgba(232,200,120,0))] mix-blend-screen"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#0B0A08_0%,rgba(11,10,8,0.88)_24%,rgba(11,10,8,0.15)_58%,rgba(11,10,8,0.5)_100%)]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(11,10,8,0.75)_100%)]" />
      <div data-hero-shade aria-hidden="true" className="absolute inset-0 -z-10 bg-ink opacity-0" />

      <div data-hero-content className="mx-auto flex h-full max-w-[1240px] flex-col justify-end px-6 pb-8 md:pb-12">
        <p data-hero-fade className="eyebrow mb-5">
          Excelência em cada detalhe
        </p>
        <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,380px)] lg:items-end">
          <h1 data-hero-fade data-hero-title className="headline text-[clamp(52px,9.2vw,132px)]">
            Seu estilo,
            <br />
            <span className="text-gold-grad">nossa marca.</span>
          </h1>
          <div className="flex flex-col gap-6 lg:pb-3">
            <p data-hero-fade className="hidden text-lg leading-relaxed text-cream-2 sm:block">
              Corte, barba e cuidado com hora marcada. Escolha o serviço e o barbeiro direto pelo celular.
            </p>
            <div data-hero-fade className="flex flex-wrap gap-3">
              <a href={bookingHref()} className={btnPrimary} data-magnetic>
                Agendar agora
              </a>
              <a href="#servicos" className={btnGhost}>
                Serviços e preços
              </a>
            </div>
          </div>
        </div>
        <div data-hero-line className="mt-10 h-px origin-left bg-gradient-to-r from-gold via-line-2 to-transparent" />
        <div data-hero-fade className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-sm text-mute">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold" />
            {hoursText}
          </span>
          <span>{SITE.address}</span>
          <span className="hidden items-center gap-2 md:flex" aria-hidden="true">
            Role
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          </span>
        </div>
      </div>
    </section>
  );
}
