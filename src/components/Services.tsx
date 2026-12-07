import Image from "next/image";
import { ArrowUpRight, Check, Eye, Wrench } from "lucide-react";
import { Button, Reveal, SectionHead } from "./ui";

const TESTS = [
  { n: "01", t: "Mprehtësia e shikimit", r: "20/20" },
  { n: "02", t: "Presioni i syrit", r: "mmHg" },
  { n: "03", t: "Shikimi i ngjyrave", r: "check" },
  { n: "04", t: "Shikimi në thellësi", r: "check" },
  { n: "05", t: "Receta përfundimtare", r: "Rx" },
];

const card = "group relative overflow-hidden rounded-[24px] shadow-[var(--shadow-card)] transition duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-float)]";

export default function Services() {
  return (
    <section id="sherbimet" className="bg-subtle">
      <div className="section mx-auto max-w-[1440px]">
        <SectionHead index="04" label="Shërbimet" right="Në dyqan  ·  Rr. Myslym Shyri" />
        <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <Reveal>
            <h2 className="font-display text-[38px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[44px] lg:text-[56px]">
              Gjithçka për sytë,
              <br />
              në një vend.
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-[440px] lg:mt-4">
            <p className="text-[16px] leading-[1.5] text-ink-2 lg:text-[18px]">
              Nga kontrolli i parë te syzet gati në dorë. Optometristi dhe laboratori janë këtu në dyqan, ndaj nuk pret javë të tëra.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 lg:mt-12 lg:grid-cols-[520px_minmax(0,1fr)]">
          {/* A — full eye exam */}
          <Reveal className={`${card} bg-white p-5 sm:p-7`}>
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
                <Eye className="size-6" strokeWidth={2} />
              </span>
              <span className="rounded-full bg-brand-soft px-3 py-[6px] font-mono text-[11px] font-medium tracking-[0.12em] text-brand">20 MIN · FALAS ME SYZE</span>
            </div>
            <h3 className="mt-5 font-display text-[30px] sm:text-[34px] font-semibold leading-[1.08] tracking-[-0.02em]">
              Kontroll i plotë
              <br />i shikimit
            </h3>
            <p className="mt-4 max-w-[440px] text-[15px] leading-[1.55] text-ink-2">
              Pesë teste në një vizitë, me aparatura dixhitale. Në fund merr recetën tënde të shkruar.
            </p>
            <ul className="mt-4 border-t border-line">
              {TESTS.map((t, i) => {
                const last = i === TESTS.length - 1;
                return (
                  <li
                    key={t.n}
                    className={`flex items-center gap-4 px-3 transition duration-200 ${
                      last ? "mt-1 rounded-[10px] bg-brand py-[11px] text-white" : "-mx-0 border-b border-line py-[11px] hover:rounded-[10px] hover:border-transparent hover:bg-brand-soft"
                    }`}
                  >
                    <span className={`font-mono text-[11px] ${last ? "text-white/70" : "text-ink-3"}`}>{t.n}</span>
                    <span className="flex-1 text-[15px] font-medium">{t.t}</span>
                    {t.r === "check" ? (
                      <Check className="size-4 text-brand" strokeWidth={2.5} />
                    ) : (
                      <span className={`font-mono text-[12px] font-medium ${last ? "text-white" : "text-brand"}`}>{t.r}</span>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 sm:mt-9">
              <Button href="#rezervo" className="max-sm:w-full max-sm:justify-center">Rezervo kontrollin</Button>
              <span className="text-[14px] text-ink-3 max-sm:w-full max-sm:text-center">Optometrist i licencuar  ·  Receta e shkruar</span>
            </div>
          </Reveal>

          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* B — lab */}
              <Reveal delay={0.05} className={`${card} min-h-[276px] bg-white`}>
                <div className="absolute inset-y-0 left-[50%] right-0 overflow-hidden sm:left-[40%]">
                  <Image src="/images/foto/laboratori.webp" alt="Optometrist që monton lentet në syze në laborator" fill sizes="(min-width:1024px) 240px, 60vw" className="object-cover object-[60%_40%] transition duration-700 group-hover:scale-105" />
                </div>
                <div className="absolute inset-y-0 left-[50%] w-[40%] bg-gradient-to-r from-white to-transparent sm:left-[40%] sm:w-[45%]" />
                <div className="relative flex h-full flex-col p-5 sm:p-7">
                  <span className="overline text-ink-3">Laborator në dyqan</span>
                  <p className="mt-3 flex items-end gap-2 font-display font-semibold leading-[0.8] text-brand">
                    <span className="text-[88px] tracking-[-0.05em] sm:text-[104px]">48</span>
                    <span className="pb-1 text-[28px]">orë</span>
                  </p>
                  <p className="mt-auto max-w-[150px] pt-6 text-[14px] sm:max-w-[180px] sm:text-[15px] leading-[1.5] text-ink-2">Lentet priten dhe montohen këtu. Syzet i merr gati brenda dy ditësh.</p>
                </div>
              </Reveal>
              {/* C — contact lenses */}
              <Reveal delay={0.1} className={`${card} min-h-[276px] bg-brand text-white`}>
                <Image src="/images/foto/lente-kontakti.webp" alt="Lente kontakti mbi gisht" fill sizes="(min-width:1024px) 380px, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-br from-brand/95 via-brand/80 to-brand/55" />
                <div className="relative flex h-full flex-col p-5 sm:p-7">
                  <div className="flex items-start justify-between">
                    <span className="overline text-white/80">Lente kontakti</span>
                    <a href="#rezervo" aria-label="Rezervo provën e lenteve" className="grid size-10 place-items-center rounded-full bg-white text-brand transition group-hover:rotate-45">
                      <ArrowUpRight className="size-5" />
                    </a>
                  </div>
                  <h3 className="mt-4 font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em]">
                    Provën e parë
                    <br />
                    ta bëjmë falas.
                  </h3>
                  <div className="mt-auto flex flex-wrap gap-2 pt-6">
                    {["Ditore", "Mujore", "Torike", "Me ngjyrë"].map((c) => (
                      <span key={c} className="rounded-full bg-white/15 px-3 py-[7px] text-[13px] font-medium ring-1 ring-white/20 backdrop-blur">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_260px]">
              {/* D — kids */}
              <Reveal delay={0.15} className={`${card} min-h-[276px] bg-inverse text-white`}>
                <Image src="/images/foto/femije.webp" alt="Vajzë e qeshur me syze në dyqan optike" fill sizes="(min-width:1024px) 500px, 100vw" className="object-cover object-[70%_30%] transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-r from-inverse/90 via-inverse/60 to-inverse/10" />
                <div className="absolute inset-0 bg-gradient-to-t from-inverse/80 via-transparent to-transparent" />
                <div className="relative flex h-full flex-col p-5 sm:p-7">
                  <div className="flex items-start justify-between">
                    <span className="overline text-white/80">Syze për fëmijë</span>
                    <span className="rounded-full px-3 py-1 font-mono text-[11px] tracking-[0.12em] ring-1 ring-white/30">3 – 14 VJEÇ</span>
                  </div>
                  <h3 className="mt-4 font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em]">
                    Korniza që durojnë
                    <br />
                    edhe pushimin e madh.
                  </h3>
                  <div className="mt-auto grid grid-cols-3 gap-3 pt-6 sm:gap-4">
                    {[
                      ["Fleksibël", "Përkulen pa u thyer"],
                      ["1 vit", "Garanci për thyerje"],
                      ["Lente", "Plastikë e sigurt"],
                    ].map(([a, b]) => (
                      <div key={a}>
                        <p className="font-display text-[18px] font-medium">{a}</p>
                        <p className="text-[13px] text-white/75">{b}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
              {/* E — repairs */}
              <Reveal delay={0.2} className={`${card} flex min-h-[220px] flex-col bg-white p-5 sm:min-h-[276px] sm:p-7`}>
                <span className="grid size-12 place-items-center rounded-full bg-brand-soft text-brand transition group-hover:-rotate-12">
                  <Wrench className="size-6" strokeWidth={2} />
                </span>
                <h3 className="mt-auto font-display text-[24px] font-semibold leading-[1.1] tracking-[-0.01em]">
                  Riparim &amp;
                  <br />
                  rregullim
                </h3>
                <p className="mt-3 text-[14px] leading-[1.5] text-ink-2">Falas për klientët tanë, zakonisht brenda 10 minutash.</p>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
