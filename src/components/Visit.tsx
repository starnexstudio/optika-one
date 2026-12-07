import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CONTACT, WA_HELLO, waLink } from "@/lib/data";
import { Logo } from "./Header";
import { Button, Reveal } from "./ui";
import { withBase } from "@/lib/base";

const NAV = [
  ["Koleksioni", "/koleksioni"],
  ["Syze dielli", "/koleksioni?lloji=dielli"],
  ["Kontrolli", "/#sherbimet"],
  ["Gjej kornizën", "/#gjej-kornizen"],
  ["Rezervo", "/#rezervo"],
];

export default function Visit() {
  return (
    <footer id="vizito" className="relative overflow-hidden bg-inverse text-white">
      <div className="section mx-auto max-w-[1440px] !min-h-0 !pb-0">
        <span className="overline text-white/55">07 — Na vizito</span>
        <div className="mt-6 flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <Reveal>
            <h2 className="font-display text-[46px] font-semibold leading-[0.98] tracking-[-0.04em] sm:text-[56px] lg:text-[96px]">
              Rreshti i fundit
              <br />
              është i yti.
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-5 lg:items-end lg:pb-4">
            <p className="text-[16px] text-white/70 lg:text-[17px]">Kontroll falas kur blen syze. Pa pritje, me orar.</p>
            <div className="grid gap-3 sm:flex sm:flex-wrap">
              <Button href="/#rezervo">Rezervo kontrollin</Button>
              <Button href={waLink(WA_HELLO)} variant="whatsapp">
                Na shkruaj në WhatsApp
              </Button>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-8 lg:mt-20 lg:grid-cols-[1fr_1fr_1fr_412px] lg:gap-6">
          {[
            ["Adresa", [CONTACT.street, CONTACT.city]],
            ["Orari", ["E hënë – E shtunë", "09:00 – 20:00", "E diel: mbyllur"]],
            ["Kontakt", [CONTACT.phone, CONTACT.email]],
          ].map(([k, lines], i) => (
            <Reveal key={k as string} delay={0.05 * i} className={`border-t border-white/15 pt-5 lg:pt-6 ${i === 2 ? "col-span-2 lg:col-span-1" : ""}`}>
              <p className="font-mono text-[11px] tracking-[0.18em] text-white/55 uppercase">{k}</p>
              <div className="mt-3 space-y-1 text-[16px] leading-[1.5] lg:mt-4 lg:text-[18px]">
                {(lines as string[]).map((l) =>
                  l.startsWith("+") ? (
                    <a key={l} href={`tel:${CONTACT.phoneHref}`} className="block transition hover:text-white/70">
                      {l}
                    </a>
                  ) : l.includes("@") ? (
                    <a key={l} href={`mailto:${l}`} className="block transition hover:text-white/70">
                      {l}
                    </a>
                  ) : (
                    <p key={l}>{l}</p>
                  ),
                )}
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.2} className="group relative col-span-2 h-[210px] overflow-hidden rounded-[24px] lg:col-span-1 lg:h-[236px]">
            <Image src="/images/foto/dyqani.webp" alt="Brendësia e dyqanit Optika One me rafte syzesh" fill sizes="(min-width:1024px) 412px, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
            <a
              href="https://maps.google.com/?q=Rruga+Myslym+Shyri+Tirane"
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-lg transition hover:-translate-y-0.5"
            >
              Optika One <span className="flex items-center gap-1 text-brand">Hap në Maps <ArrowUpRight className="size-3.5" /></span>
            </a>
          </Reveal>
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-white/15 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <Logo light />
          <nav className="flex flex-wrap gap-x-7 gap-y-2 text-[15px] text-white/80">
            {NAV.map(([l, h]) => (
              <a key={l} href={withBase(h)} className="transition hover:text-white">
                {l}
              </a>
            ))}
          </nav>
          <div className="flex gap-3">
            {["IG", "FB", "TT"].map((s) => (
              <a key={s} href="#" aria-label={s} className="grid size-[38px] place-items-center rounded-full font-mono text-[11px] ring-1 ring-white/25 transition hover:bg-white hover:text-ink">
                {s}
              </a>
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-col justify-between gap-2 font-mono text-[11px] tracking-[0.18em] text-white/45 sm:flex-row">
          <span>© 2026 OPTIKA ONE &nbsp;·&nbsp; PRIVATËSIA &nbsp;·&nbsp; KUSHTET</span>
          <span>RRESHTI I FUNDIT: 20/20</span>
        </div>
      </div>
      <p aria-hidden className="pointer-events-none mt-10 select-none whitespace-nowrap pb-6 text-center font-display text-[19vw] font-semibold leading-none tracking-[-0.02em] text-white/[0.06] lg:mt-14 lg:pb-8 lg:text-[clamp(120px,15vw,214px)]">
        OPTIKA ONE
      </p>
    </footer>
  );
}
