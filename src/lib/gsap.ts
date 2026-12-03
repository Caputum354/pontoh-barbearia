"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * Divide um título em palavras mascaradas. Quem estava dentro de um
 * `.text-gold-grad` recebe o degradê em cada palavra, porque o degradê do pai
 * não acompanha filhos animados.
 */
export function splitWords(el: Element) {
  const split = SplitText.create(el, { type: "words", mask: "words", wordsClass: "sw" });
  el.querySelectorAll(".text-gold-grad").forEach((g) => {
    g.querySelectorAll(".sw").forEach((w) => w.classList.add("text-gold-grad"));
    g.classList.remove("text-gold-grad");
  });
  return split;
}
