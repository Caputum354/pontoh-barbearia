"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { btnGhost, btnPrimary } from "@/components/ui";
import type { BookingPix, BookingResult, PaymentRule, PayState } from "@/lib/panel-api";
import { contactHref } from "@/lib/site";
import { fmtDayLong, fmtMoney } from "@/lib/time";
import { book } from "./actions";

type Svc = { id: number; name: string; category: "servico" | "quimica"; duration: number; showDuration: boolean; price: number };
type Barber = { id: number; name: string; img: string | null };
type Day = { day: string; wd: string; d: number; m: string; label: string | null };
type Slot = { min: number; label: string };

const ANY = 0;

function fmtDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  return min % 60 ? `${h}h${String(min % 60).padStart(2, "0")}` : `${h}h`;
}

function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** "4:05" */
function fmtLeft(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

type Booked = Extract<BookingResult, { ok: true }>;
const PIX_KEY = "ph_pix";

/** Tela do Pix: QR, copia e cola, cronômetro e confirmação automática (pergunta ao painel a cada 4 s). */
function PixPay({ result, pix, onPaid, onExpired }: { result: Booked; pix: BookingPix; onPaid: () => void; onExpired: () => void }) {
  const deadline = new Date(pix.deadline).getTime();
  const [now, setNow] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [state, setState] = useState<PayState>("pending");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (state !== "pending") return;
    let stop = false;
    const check = async () => {
      try {
        const r = await fetch(`/api/pagamento?t=${pix.token}`, { cache: "no-store" });
        if (!r.ok) return;
        const data = (await r.json()) as { state: PayState };
        if (stop) return;
        setState(data.state);
        if (data.state === "paid") onPaid();
        else if (data.state !== "pending") onExpired();
      } catch {}
    };
    const id = setInterval(check, 4000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [state, pix.token, onPaid, onExpired]);

  const left = now === null ? null : deadline - now;
  const late = left !== null && left <= 0;

  return (
    <div className="gold-ring rounded-3xl p-6 text-center sm:p-8 md:p-12" role="status" aria-live="polite">
      <p className="eyebrow mb-3">Falta só o Pix</p>
      <h2 className="headline text-[clamp(28px,5.5vw,46px)]">
        Pague <span className="text-gold-grad">{fmtMoney(pix.amount)}</span> para confirmar
      </h2>
      <p className="mx-auto mt-3 max-w-[440px] text-sm text-cream-2">
        {fmtDayLong(result.day)}, às {result.time} · {result.serviceName} · {result.barberName}
        {pix.deposit && <span className="block text-mute">É um sinal. O restante ({fmtMoney(result.price - pix.amount)}) você paga na barbearia.</span>}
      </p>

      <div className={`mx-auto mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 font-display text-2xl font-semibold tabular-nums ${late ? "border-red-400/60 text-red-300" : "border-gold/60 text-gold"}`}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.5 2.5M9 2h6" />
        </svg>
        {left === null ? "--:--" : fmtLeft(left)}
      </div>
      <p className="mt-2 text-xs text-mute">{late ? "Conferindo o pagamento…" : "Se o Pix não for pago a tempo, o horário é liberado para outra pessoa."}</p>

      {pix.qrBase64 && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`data:image/png;base64,${pix.qrBase64}`} alt="QR Code do Pix" width={220} height={220} className="mx-auto mt-6 rounded-2xl bg-white p-2" />
      )}
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(pix.qrCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          } catch {}
        }}
        className={`${btnPrimary} mt-5 w-full max-w-[360px]`}
      >
        {copied ? "Código copiado ✓" : "Copiar código Pix (copia e cola)"}
      </button>
      <p className="mx-auto mt-4 max-w-[400px] text-sm leading-relaxed text-mute">
        No app do seu banco, escolha <strong className="text-cream-2">Pix → Pagar com QR Code</strong> ou <strong className="text-cream-2">Pix copia e cola</strong>. Assim que o
        pagamento cair, esta tela confirma sozinha.
      </p>
      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-mute">
        <span className="h-2 w-2 animate-pulse rounded-full bg-gold" aria-hidden="true" /> Aguardando pagamento
      </p>
    </div>
  );
}

function StepHead({ n, title, summary, open, onEdit }: { n: number; title: string; summary?: string; open: boolean; onEdit?: () => void }) {
  return (
    <div className="flex items-center gap-4">
      <span
        className={`flex h-9 w-9 flex-none items-center justify-center rounded-full border font-display text-base font-semibold ${
          open ? "border-gold bg-gold text-ink" : summary ? "border-gold/60 text-gold" : "border-line-2 text-mute"
        }`}
      >
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className={`font-display text-xl font-semibold uppercase tracking-[0.04em] ${open || summary ? "" : "text-mute"}`}>{title}</h2>
        {!open && summary && <p className="truncate text-sm text-cream-2">{summary}</p>}
      </div>
      {!open && summary && onEdit && (
        <button type="button" onClick={onEdit} className="text-xs font-semibold uppercase tracking-[0.16em] text-gold hover:text-gold-hi">
          Alterar
        </button>
      )}
    </div>
  );
}

export default function BookingFlow({
  services,
  barbers,
  days,
  initialServices,
  initialBarber,
  payment = null,
}: {
  services: Svc[];
  barbers: Barber[];
  days: Day[];
  initialServices: number[];
  initialBarber: number | null;
  payment?: PaymentRule | null;
}) {
  const [picked, setPicked] = useState<number[]>(initialServices);
  const [barber, setBarber] = useState<number | null>(initialBarber);
  const [day, setDay] = useState(days[0].day);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [step, setStep] = useState(initialServices.length ? (initialBarber !== null ? 3 : 2) : 1);

  // Um toque escolhe o serviço e avança; "combinar" permite marcar vários.
  const [multi, setMulti] = useState(false);
  // Enquanto o cliente não tocar num dia, pula para o primeiro dia com horário livre.
  const [autoDay, setAutoDay] = useState(true);

  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotsError, setSlotsError] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [optin, setOptin] = useState(false);
  const [website, setWebsite] = useState("");
  const [result, setResult] = useState<BookingResult | null>(null);
  // Situação do Pix do agendamento: "pending" mostra o QR; "paid" confirma; "expired" volta para escolher outro horário.
  const [payState, setPayState] = useState<PayState | null>(null);
  const [expiredMsg, setExpiredMsg] = useState(false);
  const [pending, startTransition] = useTransition();
  const daysRef = useRef<HTMLDivElement>(null);
  const firstStep = useRef(true);

  // Cliente que já marcou antes não precisa digitar de novo.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ph_cliente") ?? "null") as { name?: string; phone?: string } | null;
      if (saved?.name) setName(saved.name);
      if (saved?.phone) setPhone(maskPhone(saved.phone));
    } catch {}
  }, []);

  // Recarregou a página no meio do Pix? Volta para a tela do QR.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(PIX_KEY) ?? "null") as { result: Booked; name: string } | null;
      if (saved?.result?.pix && new Date(saved.result.pix.deadline).getTime() > Date.now() - 60_000) {
        setResult(saved.result);
        setName(saved.name);
        setPayState("pending");
      } else sessionStorage.removeItem(PIX_KEY);
    } catch {}
  }, []);

  // Ao abrir uma etapa, rola até ela (no celular a anterior pode ter empurrado tudo para baixo).
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    document.getElementById(`passo-${step}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  // Mantém o dia escolhido visível na fileira de dias.
  useEffect(() => {
    const row = daysRef.current;
    const chip = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [day, step]);

  const chosen = useMemo(() => picked.map((id) => services.find((s) => s.id === id)!).filter(Boolean), [picked, services]);
  const total = chosen.reduce((a, s) => a + s.price, 0);
  const duration = chosen.reduce((a, s) => a + s.duration, 0);
  const barberName = barber === ANY ? "Sem preferência" : barbers.find((b) => b.id === barber)?.name;
  // Pix no agendamento: regra vem do painel (sempre ou só químicas; valor inteiro ou sinal).
  const pixNeeded = Boolean(payment && (payment.policy === "always" || chosen.some((s) => s.category === "quimica")));
  const pixAmount = !payment || payment.mode !== "deposit" ? total : Math.min(total, Math.max(100, Math.round((total * payment.depositPct) / 100)));

  // Busca os horários livres sempre que muda serviço, barbeiro ou dia.
  useEffect(() => {
    if (step !== 3 || barber === null || !picked.length) return;
    const ctrl = new AbortController();
    setSlots(null);
    setSlotsError(false);
    fetch(`/api/horarios?servicos=${picked.join(",")}&barbeiro=${barber}&dia=${day}`, { signal: ctrl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: { slots: Slot[] }) => {
        const i = days.findIndex((d) => d.day === day);
        if (!data.slots.length && autoDay && i < days.length - 1) setDay(days[i + 1].day);
        else setSlots(data.slots);
      })
      .catch(() => !ctrl.signal.aborted && setSlotsError(true));
    return () => ctrl.abort();
  }, [step, barber, picked, day, autoDay, days]);

  const toggle = (id: number) => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    setSlot(null);
  };

  const goToTimes = () => {
    setDay(days[0].day);
    setAutoDay(true);
    setSlot(null);
  };

  const chooseOne = (id: number) => {
    setPicked([id]);
    goToTimes();
    setStep(barber !== null ? 3 : 2);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot || barber === null) return;
    startTransition(async () => {
      const r = await book({ serviceIds: picked, barberId: barber, day, min: slot.min, name, phone, optin, website });
      setResult(r);
      setExpiredMsg(false);
      if (r.ok) {
        setPayState(r.pix ? "pending" : null);
        try {
          localStorage.setItem("ph_cliente", JSON.stringify({ name: name.trim(), phone }));
          if (r.pix) sessionStorage.setItem(PIX_KEY, JSON.stringify({ result: r, name: name.trim() }));
        } catch {}
      }
      if (!r.ok && r.error.includes("ocupado")) {
        setSlot(null);
        setStep(3);
      }
    });
  };

  const onPaid = useCallback(() => {
    setPayState("paid");
    try {
      sessionStorage.removeItem(PIX_KEY);
    } catch {}
  }, []);
  const onExpired = useCallback(() => {
    try {
      sessionStorage.removeItem(PIX_KEY);
    } catch {}
    setPayState(null);
    setResult(null);
    setSlot(null);
    setExpiredMsg(true);
    setStep(3);
  }, []);

  if (result?.ok && result.pix && payState === "pending") {
    return <PixPay result={result} pix={result.pix} onPaid={onPaid} onExpired={onExpired} />;
  }

  if (result?.ok) {
    const paidNote = result.pix
      ? result.pix.deposit
        ? `${fmtMoney(result.price)} (sinal de ${fmtMoney(result.pix.amount)} pago ✓, resto na barbearia)`
        : `${fmtMoney(result.price)} (pago pelo Pix ✓)`
      : `${fmtMoney(result.price)} (pago na barbearia)`;
    return (
      <div className="gold-ring rounded-3xl p-8 text-center md:p-12" role="status">
        <p className="eyebrow mb-4">Horário confirmado</p>
        <h2 className="headline text-[clamp(34px,6vw,52px)]">
          Te esperamos, <span className="text-gold-grad">{name.split(" ")[0]}</span>
        </h2>
        <dl className="mx-auto mt-8 grid max-w-[420px] gap-3 text-left text-[15px]">
          {[
            ["Quando", `${fmtDayLong(result.day)}, às ${result.time}`],
            ["Com", result.barberName],
            ["Serviço", result.serviceName],
            ["Valor", paidNote],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-line pb-3">
              <dt className="text-mute">{k}</dt>
              <dd className="text-right font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mx-auto mt-6 max-w-[420px] text-sm leading-relaxed text-mute">
          Precisa remarcar ou cancelar?{" "}
          <a
            href={contactHref(`Olá! Preciso remarcar meu horário de ${fmtDayLong(result.day)}, às ${result.time}, com ${result.barberName}.`)}
            target="_blank"
            rel="noopener"
            className="font-semibold text-gold underline-offset-4 hover:underline"
          >
            Fale com a barbearia no WhatsApp
          </a>
          . Chegue uns 5 minutos antes.
        </p>
        <a href="/" className={`${btnGhost} mt-8`}>
          Voltar ao site
        </a>
      </div>
    );
  }

  const groups: { title: string; items: Svc[] }[] = [
    { title: "Corte, barba e cuidados", items: services.filter((s) => s.category === "servico") },
    { title: "Químicas", items: services.filter((s) => s.category === "quimica") },
  ].filter((g) => g.items.length);

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Serviços */}
      <section id="passo-1" className="scroll-mt-20 rounded-3xl border border-line bg-ink-2 p-4 sm:p-5 md:p-7">
        <StepHead
          n={1}
          title="Serviço"
          open={step === 1}
          summary={chosen.length ? `${chosen.map((s) => s.name).join(" + ")} · ${fmtMoney(total)}` : undefined}
          onEdit={() => setStep(1)}
        />
        {step !== 1 && chosen.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMulti(true);
              setStep(1);
            }}
            className="ml-[52px] mt-2 text-xs font-semibold text-gold hover:text-gold-hi"
          >
            + Adicionar outro serviço
          </button>
        )}
        {step === 1 && (
          <div className="mt-5">
            <p className="mb-4 text-sm text-mute">{multi ? "Marque todos que quiser e toque em Continuar." : "Toque no serviço que você quer."}</p>
            {groups.map((g) => (
              <div key={g.title} className="mb-5 last:mb-0">
                <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.22em] text-mute">{g.title}</h3>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {g.items.map((s) => {
                    const on = picked.includes(s.id);
                    return (
                      <li key={s.id} className="min-w-0">
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => (multi ? toggle(s.id) : chooseOne(s.id))}
                          className={`flex min-h-[56px] w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors active:bg-gold/10 ${
                            on ? "border-gold bg-gold/10" : "border-line hover:border-line-2"
                          }`}
                        >
                          {multi && (
                            <span
                              aria-hidden="true"
                              className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border ${on ? "border-gold bg-gold text-ink" : "border-line-2"}`}
                            >
                              {on && (
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                                  <path d="M5 12l5 5L20 7" />
                                </svg>
                              )}
                            </span>
                          )}
                          <span className="min-w-0 flex-1 font-semibold">{s.name}</span>
                          {s.showDuration && <span className="whitespace-nowrap text-xs text-mute">{fmtDuration(s.duration)}</span>}
                          <span className="whitespace-nowrap font-display text-lg font-semibold text-gold">{fmtMoney(s.price)}</span>
                          {!multi && (
                            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-none text-mute">
                              <path d="M9 6l6 6-6 6" />
                            </svg>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {!multi && (
              <button
                type="button"
                onClick={() => setMulti(true)}
                className="mt-2 flex min-h-11 w-full items-center justify-center rounded-2xl border border-dashed border-line-2 text-sm font-semibold text-cream-2 hover:border-gold hover:text-gold-hi"
              >
                Quer mais de um? Combinar serviços (ex.: corte + barba)
              </button>
            )}
          </div>
        )}
      </section>

      {/* 2. Barbeiro */}
      <section id="passo-2" className="scroll-mt-20 rounded-3xl border border-line bg-ink-2 p-4 sm:p-5 md:p-7">
        <StepHead n={2} title="Barbeiro" open={step === 2} summary={step > 2 ? barberName : undefined} onEdit={() => setStep(2)} />
        {step === 2 && (
          <ul className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {[{ id: ANY, name: "Sem preferência", img: null as string | null }, ...barbers].map((b) => (
              <li key={b.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setBarber(b.id);
                    goToTimes();
                    setStep(3);
                  }}
                  className={`group flex h-full w-full flex-col items-center gap-2 rounded-2xl border p-2 pb-3 transition-colors active:bg-gold/10 sm:gap-3 sm:p-3 ${
                    barber === b.id ? "border-gold bg-gold/10" : "border-line hover:border-gold/60"
                  }`}
                >
                  <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[999px_999px_10px_10px] bg-ink-3">
                    {b.img ? (
                      <Image src={b.img} alt="" fill sizes="(min-width: 640px) 240px, 30vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <Image src="/img/pontoh-logo-dourado.png" alt="" fill sizes="120px" className="object-contain p-4 opacity-80 sm:p-8" />
                    )}
                  </span>
                  <span className="text-center text-[13px] font-semibold leading-tight sm:text-base">{b.name}</span>
                  {b.id === ANY && <span className="-mt-1 text-center text-[11px] leading-tight text-mute sm:text-xs">Primeiro livre</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Dia e horário */}
      <section id="passo-3" className="scroll-mt-20 rounded-3xl border border-line bg-ink-2 p-4 sm:p-5 md:p-7">
        <StepHead
          n={3}
          title="Dia e horário"
          open={step === 3}
          summary={step > 3 && slot ? `${fmtDayLong(day)}, às ${slot.label}` : undefined}
          onEdit={() => setStep(3)}
        />
        {step === 3 && (
          <div className="mt-5">
            <div ref={daysRef} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-5 sm:px-5 md:-mx-7 md:px-7" role="listbox" aria-label="Dia">
              {days.map((d) => {
                const on = d.day === day;
                return (
                  <button
                    key={d.day}
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => {
                      setAutoDay(false);
                      setDay(d.day);
                      setSlot(null);
                    }}
                    className={`flex min-w-[68px] flex-col items-center rounded-2xl border px-3 py-2.5 transition-colors ${
                      on ? "border-gold bg-gold text-ink" : "border-line hover:border-line-2"
                    }`}
                  >
                    <span className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${on ? "" : "text-mute"}`}>{d.label ?? d.wd}</span>
                    <span className="font-display text-2xl font-semibold leading-none">{d.d}</span>
                    <span className={`text-[11px] uppercase ${on ? "" : "text-mute"}`}>{d.m}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 min-h-[120px]" aria-live="polite">
              {slotsError ? (
                <p className="text-sm text-red-300">Não conseguimos carregar os horários. Tente de novo.</p>
              ) : slots === null ? (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {Array.from({ length: 12 }, (_, i) => (
                    <span key={i} className="h-11 animate-pulse rounded-xl bg-ink-3" />
                  ))}
                </div>
              ) : slots.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line-2 p-6 text-center">
                  <p className="font-semibold">Nenhum horário livre neste dia.</p>
                  <p className="mt-1 text-sm text-mute">
                    Tente outro dia{barber !== ANY ? " ou escolha “Sem preferência” de barbeiro" : ""}.
                  </p>
                </div>
              ) : (
                <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {slots.map((s) => (
                    <li key={s.min}>
                      <button
                        type="button"
                        onClick={() => {
                          setSlot(s);
                          setResult(null);
                          setStep(4);
                        }}
                        className={`h-11 w-full rounded-xl border font-semibold tabular-nums transition-colors ${
                          slot?.min === s.min ? "border-gold bg-gold text-ink" : "border-line hover:border-gold hover:text-gold-hi"
                        }`}
                      >
                        {s.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {result && !result.ok && <p className="mt-4 text-sm text-red-300">{result.error}</p>}
            {expiredMsg && (
              <p role="alert" className="mt-4 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-cream">
                O tempo para pagar o Pix acabou e o horário foi liberado. Nenhum valor foi cobrado. Escolha um horário e tente de novo.
              </p>
            )}
          </div>
        )}
      </section>

      {/* 4. Seus dados */}
      <section id="passo-4" className="scroll-mt-20 rounded-3xl border border-line bg-ink-2 p-4 sm:p-5 md:p-7">
        <StepHead n={4} title="Seus dados" open={step === 4} />
        {step === 4 && slot && (
          <form onSubmit={submit} className="relative mt-5 grid gap-4">
            <div className="rounded-2xl border border-line bg-ink p-4 text-sm leading-relaxed">
              <p className="font-semibold">
                {fmtDayLong(day)}, às {slot.label}
              </p>
              <p className="text-cream-2">
                {chosen.map((s) => s.name).join(" + ")} · {barberName}
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-gold">{fmtMoney(total)}</p>
              {pixNeeded && payment && (
                <p className="mt-2 text-[13px] text-cream-2">
                  Para garantir o horário, pague {pixAmount < total ? <>um sinal de <strong className="text-gold">{fmtMoney(pixAmount)}</strong></> : <strong className="text-gold">{fmtMoney(pixAmount)}</strong>} pelo Pix
                  em até {payment.minutes} minutos.
                </p>
              )}
            </div>
            <label className="grid gap-1.5">
              <span className="text-[13px] font-semibold text-cream-2">Seu nome</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                autoComplete="name"
                className="h-12 rounded-xl border border-line-2 bg-ink px-4 text-base focus:border-gold focus:outline-none"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-[13px] font-semibold text-cream-2">WhatsApp</span>
              <input
                value={phone}
                onChange={(e) => setPhone(maskPhone(e.target.value))}
                required
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="(84) 99999-8888"
                className="h-12 rounded-xl border border-line-2 bg-ink px-4 text-base tabular-nums focus:border-gold focus:outline-none"
              />
            </label>
            {/* Armadilha para robôs: escondido de pessoas. */}
            <input
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              name="website"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4">
              <input type="checkbox" checked={optin} onChange={(e) => setOptin(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-[#d4a84b]" />
              <span className="text-sm leading-relaxed text-cream-2">
                Quero receber pelo WhatsApp a confirmação e o lembrete do meu horário, e novidades da Ponto.H. Posso pedir para parar quando
                quiser.
              </span>
            </label>
            {result && !result.ok && (
              <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                {result.error}
              </p>
            )}
            <button type="submit" className={`${btnPrimary} min-h-14 w-full text-[14px]`} disabled={pending}>
              {pending ? (pixNeeded ? "Gerando o Pix…" : "Confirmando…") : pixNeeded ? "Continuar para o Pix" : "Confirmar agendamento"}
            </button>
            <p className="text-center text-xs text-mute">
              {pixNeeded ? (pixAmount < total ? "Sinal pelo Pix, restante na barbearia." : "Pagamento pelo Pix.") : "Pagamento na barbearia."} Duração estimada: {fmtDuration(duration)}.
            </p>
          </form>
        )}
      </section>

      {/* Barra fixa da etapa de serviços */}
      {step === 1 && multi && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          <div className="mx-auto flex max-w-[880px] items-center justify-between gap-4 px-5 py-4">
            <p className="text-sm">
              {chosen.length ? (
                <>
                  <span className="font-semibold">
                    {chosen.length} {chosen.length === 1 ? "serviço" : "serviços"}
                  </span>
                  <span className="text-mute"> · {fmtDuration(duration)} · </span>
                  <span className="font-display text-lg font-semibold text-gold">{fmtMoney(total)}</span>
                </>
              ) : (
                <span className="text-mute">Escolha um ou mais serviços</span>
              )}
            </p>
            <button
              type="button"
              className={btnPrimary}
              disabled={!chosen.length}
              onClick={() => {
                goToTimes();
                setStep(barber !== null ? 3 : 2);
              }}
            >
              Continuar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
