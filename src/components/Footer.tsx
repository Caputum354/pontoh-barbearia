import Image from "next/image";
import { contactHref, instagramHref, SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="stripe h-1.5 opacity-80" aria-hidden="true" data-stripe />
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-6 px-6 py-10 text-sm text-mute">
        <span className="flex items-center gap-4">
          <Image src="/img/pontoh-logo-dourado.png" alt="" width={44} height={44} />
          <span className="font-display text-base font-semibold tracking-[0.22em] text-cream">
            PONTO<span className="text-gold">.</span>H
            <span className="ml-3 hidden text-mute sm:inline">{SITE.slogan.toUpperCase()}</span>
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href={instagramHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-cream-2 hover:text-gold-hi">
            @{SITE.instagram}
          </a>
          {SITE.whatsapp && (
            <a href={contactHref("Olá! Vim pelo site da Ponto.H.")} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-cream-2 hover:text-gold-hi">
              WhatsApp (11) 94843-4924
            </a>
          )}
          <span>© {new Date().getFullYear()} · {SITE.name}</span>
        </span>
      </div>
    </footer>
  );
}
