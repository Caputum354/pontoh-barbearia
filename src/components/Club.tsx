import type { SitePlan } from "@/lib/catalog";
import { contactHref } from "@/lib/site";
import { btnGhost, btnPrimary } from "./ui";

/** Clube Ponto.H: planos de assinatura cadastrados no painel (Assinaturas → Planos → "Mostrar no site"). */
export default function Club({ plans }: { plans: SitePlan[] }) {
  return (
    <section id="clube" className="scroll-mt-20 bg-ink-2">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-14 px-6 py-24 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="flex min-w-0 max-w-[640px] flex-col gap-6">
            <p data-reveal className="eyebrow">
              Clube Ponto.H
            </p>
            <h2 data-split className="headline text-[clamp(44px,6.4vw,84px)]">
              Seu visual <span className="text-gold-grad">sempre em dia.</span>
            </h2>
          </div>
          <p data-reveal className="max-w-[420px] text-lg leading-relaxed text-cream-2">
            Assine um plano mensal e venha quantas vezes o plano incluir, sem pagar na hora. É só agendar normalmente.
          </p>
        </div>

        {plans.length > 0 ? (
          <ul data-stagger className={`grid gap-6 md:grid-cols-2 ${plans.length >= 3 ? "lg:grid-cols-3" : ""}`}>
            {plans.map((p, i) => {
              const top = plans.length > 1 && i === plans.length - 1;
              return (
                <li key={p.id} className={`${top ? "gold-ring" : "border border-line-2"} flex min-w-0 flex-col gap-6 rounded-3xl p-8 md:p-9`}>
                  <span className="text-[13px] font-semibold uppercase tracking-[0.24em] text-mute">{p.name}</span>
                  <span className="font-display text-[clamp(44px,5vw,60px)] font-bold leading-none">
                    <span className="text-gold-grad">{p.price}</span>
                    <span className="ml-1 font-sans text-lg font-medium text-mute">/mês</span>
                  </span>
                  {p.items.length > 0 && (
                    <ul className="flex flex-col gap-2.5 text-[17px] text-cream-2">
                      {p.items.map((it) => (
                        <li key={it.name}>
                          — {it.qty}× {it.name} por mês
                        </li>
                      ))}
                    </ul>
                  )}
                  {p.description && <p className="text-[15px] leading-relaxed text-mute">{p.description}</p>}
                  <a
                    href={contactHref(`Olá! Quero assinar o ${p.name} (${p.price}/mês) do Clube Ponto.H.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${top ? btnPrimary : btnGhost} mt-auto`}
                    data-magnetic
                  >
                    Quero assinar
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <a data-reveal href={contactHref("Olá! Quero saber dos planos do Clube Ponto.H.")} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} self-start`}>
            Quero saber dos planos
          </a>
        )}
      </div>
    </section>
  );
}
