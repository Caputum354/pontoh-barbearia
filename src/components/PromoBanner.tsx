import Image from "next/image";
import type { SiteBanner } from "@/lib/panel-api";
import { bookingHref } from "@/lib/site";
import { btnPrimary } from "./ui";

/**
 * Banner de promoção editado no painel (Banner do site). Só aparece quando está ligado e dentro do período.
 * Ocupa a largura toda da página, como a faixa de serviços logo acima.
 */
export default function PromoBanner({ banner }: { banner: SiteBanner | null }) {
  if (!banner) return null;
  const until = banner.endsOn ? banner.endsOn.split("-").reverse().slice(0, 2).join("/") : null;
  const href = bookingHref(banner.ctaService ?? undefined);

  return (
    <section aria-label="Promoção" className="w-full">
      <div
        data-reveal
        className={`relative isolate flex min-h-[560px] w-full items-end overflow-hidden border-b border-gold/40 md:min-h-[min(80vh,760px)] ${
          banner.imageId ? "bg-ink-3" : "gold-ring"
        }`}
      >
        {banner.imageId && (
          <Image
            src={`/api/banner/${banner.imageId}`}
            alt=""
            fill
            unoptimized
            sizes="100vw"
            className="-z-10 object-cover object-[50%_30%]"
          />
        )}
        {banner.imageId && (
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(11,10,8,0.95)_0%,rgba(11,10,8,0.55)_45%,rgba(11,10,8,0.1)_100%)] md:bg-[linear-gradient(90deg,rgba(11,10,8,0.92)_0%,rgba(11,10,8,0.6)_40%,rgba(11,10,8,0.05)_100%)]" />
        )}
        <div className="mx-auto w-full max-w-[1240px] px-6 py-12 md:py-20">
          <div className="max-w-[640px]">
            <p className="eyebrow mb-3">
              Promoção{until && <span className="text-cream-2"> · até {until}</span>}
            </p>
            {banner.title && <h2 className="headline text-[clamp(36px,6vw,80px)]">{banner.title}</h2>}
            {banner.subtitle && <p className="mt-4 text-[16px] leading-relaxed text-cream-2 md:text-[19px]">{banner.subtitle}</p>}
            <a href={href} className={`${btnPrimary} mt-8`} data-magnetic>
              {banner.ctaLabel || "Agendar agora"}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
