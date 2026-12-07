import Image from "next/image";
import { LOOKBOOK } from "@/lib/data";
import { Button, Reveal, SectionHead } from "./ui";

function Circle({ i, size, className }: { i: number; size: number; className: string }) {
  const it = LOOKBOOK[i];
  return (
    <Reveal delay={0.15 * i} className={`absolute ${className}`}>
      <figure className="group relative" style={{ width: size + 36, height: size + 36 }}>
        <span className="absolute -top-[22px] left-1/2 -translate-x-1/2 font-mono text-[11px] text-ink-3">{it.acuity}</span>
        <span className="absolute inset-0 rounded-full ring-1 ring-line transition duration-500 group-hover:ring-brand/40" />
        <div className="absolute inset-[18px] overflow-hidden rounded-full bg-subtle">
          <Image
            src={it.img}
            alt={it.alt}
            fill
            sizes={`${size}px`}
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
          />
        </div>
        <figcaption className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-white py-2 pl-2 pr-4 shadow-[var(--shadow-card)] transition duration-300 group-hover:-translate-y-1">
          <span className="grid size-[26px] place-items-center rounded-full bg-brand font-mono text-[10px] text-white">0{i + 1}</span>
          <span className="text-[14px] font-medium">{it.name}</span>
          <span className="font-mono text-[12px] text-brand">{it.price}</span>
        </figcaption>
      </figure>
    </Reveal>
  );
}

export default function Lookbook() {
  return (
    <section id="koleksioni" className="section mx-auto max-w-[1440px] overflow-hidden">
      <SectionHead index="02" label="Lookbook" right="Modelet e sezonit  ·  Dimër 2026" />
      <div className="mt-8 grid gap-8 lg:mt-8 lg:block">
        <Reveal className="max-w-[420px] lg:absolute lg:left-16 lg:top-[100px]">
          <h2 className="font-display text-[44px] font-semibold leading-[1] tracking-[-0.035em] lg:text-[76px]">
            Syze që nuk do t’i heqësh më.
          </h2>
          <p className="mt-5 max-w-[350px] text-[16px] lg:mt-7 leading-[1.6] text-ink-2">
            Korniza të zgjedhura një nga një, për fytyra të vërteta. Provoji në dyqan dhe merr mendimin e optometristit.
          </p>
          <div className="mt-7 lg:mt-11">
            <Button href="/koleksioni" variant="secondary">
              Shiko koleksionin
            </Button>
          </div>
        </Reveal>

        {/* desktop composition */}
        <div className="relative hidden h-[740px] lg:block">
          <Circle i={0} size={500} className="left-[452px] top-[148px]" />
          <Circle i={1} size={300} className="left-[1022px] top-[38px]" />
          <Circle i={2} size={220} className="left-[1102px] top-[488px]" />
        </div>

        {/* phone: swipe through the frames, the next one peeks in */}
        <div className="lg:hidden">
          <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-5 pb-6 pt-7">
            {LOOKBOOK.map((it, i) => (
              <figure key={it.name} className="relative w-[78%] shrink-0 snap-center sm:w-[46%]">
                <span className="absolute -top-[22px] left-1/2 -translate-x-1/2 font-mono text-[11px] text-ink-3">{it.acuity}</span>
                <div className="rounded-full p-[10px] ring-1 ring-line">
                  <div className="relative aspect-square overflow-hidden rounded-full bg-subtle">
                    <Image src={it.img} alt={it.alt} fill sizes="(max-width: 640px) 78vw, 46vw" className="object-cover" />
                  </div>
                </div>
                <figcaption className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white py-[6px] pl-[6px] pr-3 shadow-[var(--shadow-card)]">
                  <span className="grid size-6 place-items-center rounded-full bg-brand font-mono text-[10px] text-white">0{i + 1}</span>
                  <span className="text-[13.5px] font-medium">{it.name}</span>
                  <span className="font-mono text-[12px] text-brand">{it.price}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-3 flex items-center justify-between font-mono text-[11px] tracking-[0.14em] text-ink-3">
            <span>MODELET E SEZONIT · DIMËR 2026</span>
            <span>RRËSHQIT →</span>
          </p>
        </div>
      </div>
    </section>
  );
}
