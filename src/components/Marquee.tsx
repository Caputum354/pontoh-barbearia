"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

const items = [
  "Corte",
  "Barba",
  "Barba terapia",
  "Sobrancelha",
  "Penteado",
  "Pezinho",
  "Hidratação",
  "Limpeza de pele",
  "Luzes",
  "Nevou",
  "Progressiva",
  "Botox",
];

// Faixa infinita de serviços. Acelera com a velocidade da rolagem e inverte o sentido junto.
export default function Marquee() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const loop = gsap.to("[data-track]", { xPercent: -50, ease: "none", duration: 48, repeat: -1 });
        loop.totalTime(loop.duration() * 50); // permite tocar ao contrário sem travar no zero

        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate(self) {
            const boost = gsap.utils.clamp(1, 7, Math.abs(self.getVelocity()) / 220);
            gsap.to(loop, { timeScale: self.direction * boost, duration: 0.25, overwrite: true });
            gsap.to(loop, { timeScale: self.direction, duration: 1.4, delay: 0.25 });
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden="true" className="relative overflow-hidden border-y border-line bg-ink-2">
      <div className="stripe h-1.5 opacity-80" data-stripe />
      <div data-track className="flex w-max py-6">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {items.map((t) => (
              <span key={t} className="flex items-center">
                <span className="headline px-7 text-4xl font-semibold text-cream/90 md:text-6xl">{t}</span>
                <span className="font-serif text-3xl italic text-gold md:text-4xl">·</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="stripe h-1.5 opacity-80" data-stripe />
    </div>
  );
}
