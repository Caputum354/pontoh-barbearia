"use client";

import { FINE_POINTER, gsap, MOTION_OK, ScrollTrigger, splitWords, useGSAP } from "@/lib/gsap";

/**
 * Animações gerais, ligadas por atributo no HTML:
 *  data-split   → título sobe palavra por palavra
 *  data-reveal  → bloco aparece subindo
 *  data-stagger → filhos aparecem um depois do outro
 *  data-stripe  → faixa de poste de barbeiro corre com a rolagem
 *  data-magnetic→ botão puxado pelo cursor
 * Fica por último na página, para medir depois das seções fixadas (pin).
 */
export default function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const splits = gsap.utils.toArray<HTMLElement>("[data-split]").map((el) => {
        const split = splitWords(el);
        gsap.set(el, { autoAlpha: 1 });
        gsap.from(split.words, {
          yPercent: 115,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.07,
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
        return split;
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 36 },
          { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.fromTo(
          el.children,
          { autoAlpha: 0, y: 28 },
          { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: el, start: "top 88%", once: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-stripe]").forEach((el) => {
        gsap.fromTo(
          el,
          { backgroundPositionX: "0px" },
          { backgroundPositionX: "240px", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });

      return () => splits.forEach((s) => s.revert());
    });

    mm.add(`${MOTION_OK} and ${FINE_POINTER}`, () => {
      const cleanups = gsap.utils.toArray<HTMLElement>("[data-magnetic]").map((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.25);
          yTo((e.clientY - r.top - r.height / 2) * 0.35);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
      return () => cleanups.forEach((c) => c());
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  });

  return null;
}
