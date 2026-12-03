"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { bookingHref } from "@/lib/site";
import { btnGhost } from "./ui";

export default function Team({ team }: { team: { name: string; img: string }[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // A foto da equipe abre a partir de um arco (o mesmo arco da marca) até tomar a tela.
      mm.add({ motion: MOTION_OK, desktop: "(min-width: 768px)" }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        const from = desktop
          ? "inset(14% 34% 14% 34% round 600px 600px 28px 28px)"
          : "inset(16% 12% 22% 12% round 600px 600px 22px 22px)";

        const tl = gsap.timeline({
          scrollTrigger: { trigger: "[data-team-pin]", start: "top top", end: "+=140%", pin: true, scrub: 0.8 },
        });
        tl.fromTo("[data-team-frame]", { clipPath: from }, { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", ease: "power2.inOut", duration: 1 })
          .fromTo("[data-team-img]", { scale: 1.35 }, { scale: 1, ease: "power2.inOut", duration: 1 }, 0)
          .fromTo("[data-team-intro]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, 0.05)
          .fromTo("[data-team-text]", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.35 }, 0.6);

        // Retratos: sobem de dentro do arco, um depois do outro.
        gsap.set("[data-portrait-clip]", { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set("[data-portrait-meta]", { autoAlpha: 0 });
        ScrollTrigger.batch("[data-portrait]", {
          start: "top 85%",
          once: true,
          onEnter: (els) => {
            els.forEach((el, i) => {
              const clip = el.querySelector("[data-portrait-clip]");
              const img = el.querySelector("[data-portrait-img]");
              gsap.fromTo(clip, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.out", delay: i * 0.12 });
              gsap.fromTo(img, { scale: 1.4 }, { scale: 1, duration: 1.6, ease: "expo.out", delay: i * 0.12 });
              gsap.fromTo(el.querySelectorAll("[data-portrait-meta]"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.3 + i * 0.12, stagger: 0.06 });
            });
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="equipe" className="scroll-mt-20">
      <div data-team-pin className="relative isolate h-[100svh] min-h-[600px] overflow-hidden">
        <p data-team-intro className="eyebrow absolute inset-x-0 top-[6%] z-10 text-center max-md:hidden" aria-hidden="true">
          A equipe
        </p>
        <div data-team-frame className="absolute inset-0 -z-10 overflow-hidden">
          <div data-team-img className="absolute inset-0 will-change-transform">
            <Image src="/img/foto-da-equipe.jpg" alt="" fill sizes="100vw" className="object-cover object-[50%_25%]" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(to_top,#0B0A08_0%,rgba(11,10,8,0.7)_30%,rgba(11,10,8,0.1)_65%,rgba(11,10,8,0.45)_100%)]" />
        </div>

        <div className="mx-auto flex h-full max-w-[1240px] flex-col justify-end px-6 pb-12 md:pb-16">
          <p data-team-text className="eyebrow mb-4">
            Equipe
          </p>
          <h2 data-team-text className="headline text-[clamp(44px,7.4vw,108px)]">
            Quem cuida <span className="text-gold-grad">de você</span>
          </h2>
          <ul data-team-text className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold uppercase tracking-[0.24em] text-cream-2">
            {team.map((b, i) => (
              <li key={b.name} className="flex items-center gap-4">
                {i > 0 && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />}
                {b.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-6 py-24">
        <ul className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
          {team.map((b) => (
            <li key={b.name} data-portrait className="flex flex-col items-center">
              <div className="w-full rounded-[999px_999px_20px_20px] border border-line-2 p-2">
                <div data-portrait-clip className="relative aspect-[4/5] overflow-hidden rounded-[999px_999px_14px_14px] bg-ink-3">
                  <div data-portrait-img className="absolute inset-0">
                    <Image src={b.img} alt={`Barbeiro ${b.name}`} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
                  </div>
                </div>
              </div>
              <p data-portrait-meta className="headline mt-5 text-center text-xl font-semibold tracking-[0.04em] md:text-2xl">
                {b.name}
              </p>
              <p data-portrait-meta className="mt-1 text-sm text-mute">
                Barbeiro
              </p>
              <a
                data-portrait-meta
                href={bookingHref(undefined, b.name)}
                aria-label={`Agendar com ${b.name}`}
                className={`${btnGhost} mt-4 px-6`}
              >
                Agendar
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
