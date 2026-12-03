"use client";

import Image from "next/image";
import { useRef } from "react";
import { FINE_POINTER, gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { bookingHref, type Service } from "@/lib/site";

function List({ title, items, offset }: { title: string; items: Service[]; offset: number }) {
  return (
    <div className="mb-16 last:mb-0">
      <h3 data-reveal className="mb-2 text-[13px] font-semibold uppercase tracking-[0.3em] text-mute">
        {title}
      </h3>
      <ul data-stagger className="grid grid-cols-1 gap-x-16 md:grid-cols-2">
        {items.map((s, i) => (
          <li key={s.name} className="min-w-0">
            <a
              href={bookingHref(s.name)}
              data-row={offset + i}
              aria-label={`Agendar ${s.name}, ${s.price}`}
              className="group relative flex min-h-[64px] items-center gap-3 border-b border-line py-4 sm:gap-5 sm:py-5"
            >
              <span aria-hidden="true" className="w-6 flex-none font-serif text-sm italic text-mute sm:w-7">
                {String(offset + i + 1).padStart(2, "0")}
              </span>
              <span className="headline min-w-0 flex-1 text-[21px] font-semibold tracking-[0.03em] transition-[transform,color] duration-500 group-hover:translate-x-2 group-hover:text-gold-hi sm:text-[24px] md:text-[28px]">
                {s.name}
              </span>
              {s.time && <span className="whitespace-nowrap text-xs text-mute sm:text-sm">{s.time}</span>}
              <span className="headline min-w-[64px] whitespace-nowrap text-right text-[21px] font-semibold text-gold sm:min-w-[84px] sm:text-[24px] md:text-[28px]">
                {s.price}
              </span>
              <span aria-hidden="true" className="absolute -bottom-px left-0 h-px w-0 bg-gold transition-[width] duration-700 group-hover:w-full" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Services({ services, quimicas }: { services: Service[]; quimicas: Service[] }) {
  const root = useRef<HTMLElement>(null);
  const all = [...services, ...quimicas];

  // Prévia com foto do serviço que segue o cursor (só em mouse).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${FINE_POINTER}`, () => {
        const preview = root.current!.querySelector<HTMLElement>("[data-preview]")!;
        const imgs = gsap.utils.toArray<HTMLElement>("[data-preview-img]", preview);
        const xTo = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3" });
        const yTo = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3" });
        const rTo = gsap.quickTo(preview, "rotation", { duration: 0.8, ease: "power3" });
        let lastX = 0;

        gsap.set(preview, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });

        const onMove = (e: PointerEvent) => {
          xTo(e.clientX);
          yTo(e.clientY);
          rTo(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
          lastX = e.clientX;
        };
        const show = (idx: number) => {
          imgs.forEach((img, i) => gsap.to(img, { autoAlpha: i === idx ? 1 : 0, duration: 0.35, overwrite: true }));
          gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)", overwrite: "auto" });
        };
        const hide = () => gsap.to(preview, { autoAlpha: 0, scale: 0.6, duration: 0.35, overwrite: "auto" });

        const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
        const enters = rows.map((row) => {
          const fn = () => show(Number(row.dataset.row));
          row.addEventListener("pointerenter", fn);
          row.addEventListener("pointerleave", hide);
          return fn;
        });
        window.addEventListener("pointermove", onMove);

        return () => {
          rows.forEach((row, i) => {
            row.removeEventListener("pointerenter", enters[i]);
            row.removeEventListener("pointerleave", hide);
          });
          window.removeEventListener("pointermove", onMove);
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="servicos" className="relative mx-auto max-w-[1240px] scroll-mt-20 px-6 py-24 md:py-32">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p data-reveal className="eyebrow mb-4">
            + Estilo · + Confiança · + Atitude
          </p>
          <h2 data-split className="headline text-[clamp(44px,6.4vw,88px)]">
            Nossos <span className="text-gold-grad">serviços</span>
          </h2>
        </div>
        <p data-reveal className="max-w-[340px] leading-relaxed text-mute">
          Toque em um serviço para escolher barbeiro e horário. Sem aplicativo, confirmação na hora.
        </p>
      </div>

      <List title="Corte, barba e cuidados" items={services} offset={0} />
      <List title="Químicas" items={quimicas} offset={services.length} />

      <div
        data-preview
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 hidden h-64 w-48 overflow-hidden rounded-[999px_999px_18px_18px] border border-gold/70 bg-ink-3 shadow-[0_30px_80px_rgba(0,0,0,0.6)] lg:block"
        style={{ visibility: "hidden" }}
      >
        {all.map((s) => (
          <div key={s.name} data-preview-img className="absolute inset-0 opacity-0">
            <Image src={s.img} alt="" fill sizes="192px" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}
