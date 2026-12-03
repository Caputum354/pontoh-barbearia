"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { gallery, instagramHref, SITE } from "@/lib/site";

// "Feito aqui": no computador a seção fica presa e os trabalhos passam na horizontal.
// No celular é uma fileira que se arrasta com o dedo.
export default function Gallery() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        const track = root.current!.querySelector<HTMLElement>("[data-gal-track]")!;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const move = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: "[data-gal-pin]",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set("[data-gal-progress]", { scaleX: self.progress }),
          },
        });

        // Cada foto desliza um pouco dentro da moldura enquanto passa.
        gsap.utils.toArray<HTMLElement>("[data-gal-img]").forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -7 },
            {
              xPercent: 7,
              ease: "none",
              scrollTrigger: { trigger: img.parentElement, containerAnimation: move, start: "left right", end: "right left", scrub: true },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="trabalhos" className="scroll-mt-20 border-t border-line">
      <div data-gal-pin className="flex flex-col justify-center py-24 lg:h-[100svh] lg:pb-0 lg:pt-20">
        <div className="mx-auto mb-10 flex w-full max-w-[1240px] flex-wrap items-end justify-between gap-5 px-6">
          <div>
            <p data-reveal className="eyebrow mb-4">
              Trabalhos
            </p>
            <h2 data-split className="headline text-[clamp(44px,6.4vw,88px)]">
              Feito <span className="text-gold-grad">aqui</span>
            </h2>
          </div>
          <a data-reveal href={instagramHref} target="_blank" rel="noopener" className="font-semibold text-cream underline-offset-4 hover:text-gold-hi hover:underline">
            Ver mais no Instagram @{SITE.instagram} →
          </a>
        </div>

        <div className="no-scrollbar snap-x snap-mandatory overflow-x-auto lg:overflow-visible">
          <ul data-gal-track className="flex w-max gap-4 px-6 lg:gap-6 lg:pl-[max(24px,calc((100vw-1240px)/2+24px))] lg:pr-[10vw]">
            {gallery.map((g, i) => (
              <li key={g.label} className="snap-start">
                <figure className="relative m-0 aspect-[4/5] h-[min(56vh,540px)] min-h-[340px] overflow-hidden rounded-2xl border border-line bg-ink-3">
                  <div data-gal-img className="absolute inset-[-2%_-10%]">
                    <Image src={g.img} alt={g.label} fill sizes="(min-width: 1024px) 34vw, 75vw" className="object-cover" />
                  </div>
                  <figcaption className="absolute bottom-3 left-3 rounded-md bg-ink/85 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-cream">
                    {g.label}
                  </figcaption>
                  <span aria-hidden="true" className="absolute right-4 top-3 font-serif text-lg italic text-gold-hi">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </figure>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto mt-10 hidden w-full max-w-[1240px] px-6 lg:block" aria-hidden="true">
          <div className="h-px bg-line">
            <div data-gal-progress className="h-px origin-left scale-x-0 bg-gold" />
          </div>
        </div>
      </div>
    </section>
  );
}
