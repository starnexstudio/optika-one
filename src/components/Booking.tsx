"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Eye, MessageCircle, Sun, Wrench } from "lucide-react";
import { DAYS, SERVICES, TIMES, waLink } from "@/lib/data";
import { Reveal } from "./ui";

function LensIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M4.5 13.5c2 2.2 4.5 3.2 7.5 3.2s5.5-1 7.5-3.2" />
    </svg>
  );
}
const ICONS = { eye: Eye, lens: LensIcon, tool: Wrench, sun: Sun };
const CHIPS = ["Para < 1 viti", "1–2 vite", "Kurrë / s'e mbaj mend"];

function freeTimes(dayN: number) {
  const busy = dayN === 9 || dayN === 16; // Wednesdays are almost full
  return TIMES.map((t) => ({ ...t, free: busy ? ["16:00", "17:30"].includes(t.t) : t.free }));
}

function Step({ n, label, state }: { n: number; label: string; state: "done" | "active" | "todo" }) {
  return (
    <div className="flex shrink-0 items-center gap-[10px]">
      <span
        className={`grid size-7 place-items-center rounded-full text-[13px] font-semibold transition duration-300 ${
          state === "done" ? "bg-white/20 text-white" : state === "active" ? "bg-white text-brand" : "text-white/60 ring-1 ring-white/30"
        }`}
      >
        {state === "done" ? <Check className="size-[14px]" strokeWidth={3} /> : n}
      </span>
      <span className={`text-[15px] font-medium ${state === "todo" ? "text-white/60" : "text-white"} ${state === "active" ? "" : "max-sm:hidden"}`}>{label}</span>
    </div>
  );
}

export default function Booking() {
  const [service, setService] = useState(0);
  const [chip, setChip] = useState(1);
  const [week, setWeek] = useState(0);
  const [day, setDay] = useState(5);
  const [time, setTime] = useState("10:30");
  const [remind, setRemind] = useState(true);
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);

  const d = DAYS[day];
  const dayN = d.n + week * 7;
  const times = useMemo(() => freeTimes(dayN), [dayN]);
  const nameOk = name.trim().length >= 2;

  const pickDay = (i: number) => {
    setDay(i);
    const ft = freeTimes(DAYS[i].n + week * 7);
    if (!ft.find((t) => t.t === time)?.free) setTime(ft.find((t) => t.free)!.t);
  };

  // The request goes to the shop's WhatsApp, already written; the shop confirms the slot from there.
  const message = () => {
    const s = SERVICES[service];
    const lines = [
      "Përshëndetje Optika One! Dua të rezervoj një orar:",
      "",
      `• Shërbimi: ${s.label} (${s.duration})`,
      `• Data: ${d.long}, ${dayN} dhjetor`,
      `• Ora: ${time}`,
      ...(service === 0 ? [`• Kontrolli i fundit: ${CHIPS[chip]}`] : []),
      `• Emri: ${name.trim()}`,
      ...(remind ? ["", "Ju lutem më kujtoni 1 orë para."] : []),
    ];
    return lines.join("\n");
  };
  const send = () => window.open(waLink(message()), "_blank", "noopener,noreferrer");

  const confirm = () => {
    setTouched(true);
    if (!nameOk) return;
    send();
    setDone(true);
  };

  const card = "rounded-[24px] bg-white p-5 text-ink lg:p-7 shadow-[0_30px_60px_rgb(0_0_0/0.18)]";

  return (
    <section id="rezervo" className="overflow-hidden bg-brand text-white">
      <div className="section mx-auto max-w-[1440px]">
        <div className="flex items-start justify-between gap-6">
          <span className="overline text-white/60">06 — Rezervo<span className="max-sm:hidden"> &nbsp;·&nbsp; 3 hapa, një minutë</span></span>
          <span className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white/10 px-3 py-[7px] text-[13px] font-medium ring-1 ring-white/15 sm:gap-[10px] sm:px-4 sm:py-[9px] sm:text-[14px]">
            <span className="size-[10px] rounded-full bg-whatsapp [animation:pulse-dot_2s_infinite]" />
            {times.filter((t) => t.free).length} orare të lira
          </span>
        </div>
        <Reveal>
          <h2 className="mt-4 font-display text-[48px] font-semibold leading-[1] tracking-[-0.035em] lg:text-[72px]">Rezervo kontrollin e shikimit.</h2>
        </Reveal>

        <div className="mt-8 flex items-center gap-3 lg:mt-10 lg:gap-4">
          <Step n={1} label="Shërbimi" state="done" />
          <span className="h-[2px] flex-1 rounded bg-white/80" />
          <Step n={2} label="Dita & ora" state="done" />
          <span className={`h-[2px] flex-1 rounded transition-colors duration-500 ${done ? "bg-white/80" : "bg-white/25"}`} />
          <Step n={3} label="Konfirmimi" state={done ? "done" : "active"} />
        </div>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[1fr_1fr_400px] lg:gap-8">
          {/* step 1 */}
          <Reveal className={card}>
            <p className="font-mono text-[11px] tracking-[0.18em] text-ink-3">HAPI 1</p>
            <h3 className="mt-[6px] font-display text-[22px] font-medium tracking-[-0.01em]">Çfarë do të bësh?</h3>
            <div className="mt-4 flex flex-col gap-3 sm:gap-4" role="radiogroup" aria-label="Shërbimi">
              {SERVICES.map((s, i) => {
                const on = i === service;
                const Ico = ICONS[s.icon];
                return (
                  <button
                    key={s.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setService(i)}
                    className={`flex items-center gap-[14px] rounded-[14px] px-4 py-[14px] text-left transition duration-200 ${
                      on ? "bg-brand-soft ring-2 ring-inset ring-brand" : "ring-1 ring-inset ring-line hover:ring-ink-3"
                    }`}
                  >
                    <span className={`grid size-11 place-items-center rounded-full transition ${on ? "bg-white text-brand" : "bg-subtle text-brand"}`}>
                      <Ico className="size-[22px]" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[16px] font-medium">{s.label}</span>
                      <span className="mt-[2px] block font-mono text-[10.5px] tracking-[0.14em] text-ink-3 uppercase">{s.meta}</span>
                    </span>
                    <span className={`grid size-5 place-items-center rounded-full ring-2 transition ${on ? "ring-brand" : "ring-line-strong/60"}`}>
                      <span className={`size-2 rounded-full bg-brand transition duration-200 ${on ? "scale-100" : "scale-0"}`} />
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-5 font-mono text-[10.5px] tracking-[0.16em] text-ink-3">KONTROLLI I FUNDIT?</p>
            <div className="mt-[10px] flex flex-wrap gap-2">
              {CHIPS.map((c, i) => (
                <button
                  key={c}
                  onClick={() => setChip(i)}
                  className={`rounded-full px-3 py-[7px] text-[13.5px] transition ${i === chip ? "bg-ink text-white" : "ring-1 ring-inset ring-line hover:ring-ink-3"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </Reveal>

          {/* step 2 */}
          <Reveal delay={0.08} className={`${card} flex flex-col`}>
            <p className="font-mono text-[11px] tracking-[0.18em] text-ink-3">HAPI 2</p>
            <h3 className="mt-[6px] font-display text-[22px] font-medium tracking-[-0.01em]">Kur të vjen mirë?</h3>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-display text-[16px] font-medium">Dhjetor 2026</span>
              <span className="flex gap-[6px]">
                <button aria-label="Java e kaluar" disabled={week === 0} onClick={() => setWeek(0)} className="grid size-10 place-items-center rounded-full bg-subtle transition lg:size-[30px] enabled:hover:bg-muted disabled:opacity-40">
                  <ChevronLeft className="size-4" />
                </button>
                <button aria-label="Java tjetër" disabled={week === 1} onClick={() => setWeek(1)} className="grid size-10 place-items-center rounded-full bg-subtle transition lg:size-[30px] enabled:hover:bg-muted disabled:opacity-40">
                  <ChevronRight className="size-4" />
                </button>
              </span>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-[6px]">
              {DAYS.map((dd, i) => {
                const on = i === day;
                const n = dd.n + week * 7;
                return (
                  <button
                    key={dd.short}
                    disabled={!dd.open}
                    onClick={() => pickDay(i)}
                    className={`flex flex-col items-center rounded-[12px] py-[10px] transition duration-200 ${
                      on ? "bg-brand text-white shadow-[0_8px_18px_rgb(1_53_166/0.3)]" : dd.open ? "bg-subtle hover:bg-muted" : "opacity-40"
                    }`}
                  >
                    <span className={`font-mono text-[10px] ${on ? "text-white/80" : "text-ink-3"}`}>{dd.short}</span>
                    <span className="mt-[2px] font-display text-[19px] font-medium">{n}</span>
                    <span className={`mt-1 size-[5px] rounded-full ${!dd.open ? "bg-transparent" : on ? "bg-white" : dd.busy || n === 16 ? "bg-ink-3" : "bg-whatsapp"}`} />
                  </button>
                );
              })}
            </div>
            <p className="mt-6 font-mono text-[11px] tracking-[0.16em] text-ink-3">
              ORARET E LIRA &nbsp;·&nbsp; {d.long.toUpperCase()} {dayN}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {times.map((t) => {
                const on = t.t === time;
                return (
                  <button
                    key={t.t}
                    disabled={!t.free}
                    onClick={() => setTime(t.t)}
                    className={`h-11 rounded-[10px] font-mono text-[14px] transition duration-200 ${
                      on ? "bg-brand text-white" : t.free ? "ring-1 ring-inset ring-line hover:ring-brand hover:text-brand" : "bg-subtle text-ink-3 line-through"
                    }`}
                  >
                    {t.t}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setRemind((r) => !r)}
              aria-pressed={remind}
              className="mt-auto flex items-center justify-between rounded-[14px] bg-subtle px-4 py-[14px] text-left transition hover:bg-muted"
            >
              <span>
                <span className="block text-[15px] font-medium">Më kujto 1 orë para</span>
                <span className="block text-[13px] text-ink-3">Mesazh në WhatsApp</span>
              </span>
              <span className={`relative h-[26px] w-[44px] rounded-full transition-colors duration-300 ${remind ? "bg-brand" : "bg-line-strong/50"}`}>
                <span className={`absolute top-[3px] size-5 rounded-full bg-white shadow transition-all duration-300 ${remind ? "left-[21px]" : "left-[3px]"}`} />
              </span>
            </button>
            <p className="mt-4 text-[14px] text-ink-3">Kërkesa shkon direkt te ne në WhatsApp dhe ta konfirmojmë orarin aty.</p>
          </Reveal>

          {/* step 3 — Rx ticket */}
          <Reveal delay={0.16} className={`${card} relative`}>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-[10px]">
                <Image src="/images/logo/optika-one-symbol.webp" alt="" width={28} height={25} className="h-[25px] w-auto" style={{ width: "auto" }} />
                <span className="font-display text-[18px] font-semibold">Rx · Optika One</span>
              </span>
              <span className="font-mono text-[12px] text-ink-3">Nr. 0427</span>
            </div>
            <p className="mt-4 font-mono text-[11px] tracking-[0.18em] text-ink-3">{done ? "HAPI 3 · KËRKESA U DËRGUA" : "HAPI 3 · FLETA JOTE"}</p>
            <dl className="mt-3 border-t border-line">
              {[
                ["Shërbimi", SERVICES[service].label],
                ["Data", `${d.long}, ${dayN} dhjetor`],
                ["Ora", time],
                ["Kohëzgjatja", SERVICES[service].duration],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-line py-[13px]">
                  <dt className="font-mono text-[10.5px] tracking-[0.16em] text-ink-3 uppercase">{k}</dt>
                  <dd key={v} className="text-[16px] [animation:fade-up_.35s_ease-out]">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            {/* perforation */}
            <div className="relative -mx-5 my-4 h-6 lg:-mx-7">
              <span className="absolute -left-[14px] top-0 size-7 rounded-full bg-brand" />
              <span className="absolute -right-[14px] top-0 size-7 rounded-full bg-brand" />
              <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-line lg:inset-x-7" />
            </div>

            <div className="relative min-h-[222px]">
              <div className={`transition-all duration-500 ${done ? "pointer-events-none translate-y-2 opacity-0" : "opacity-100"}`}>
                <label className="block font-mono text-[10.5px] tracking-[0.16em] text-ink-3">
                  EMRI
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Emri dhe mbiemri"
                    autoComplete="name"
                    className={`mt-2 block h-[46px] w-full rounded-[12px] px-4 font-sans text-[16px] tracking-normal text-ink outline-none ring-1 ring-inset transition placeholder:text-ink-3 focus:ring-2 focus:ring-brand ${
                      touched && !nameOk ? "ring-red-500" : "ring-line"
                    }`}
                  />
                </label>
                <p className={`mt-2 h-4 text-[12.5px] text-red-600 transition ${touched && !nameOk ? "opacity-100" : "opacity-0"}`}>
                  Shkruaj emrin që të ta ruajmë orarin.
                </p>
                <div className="mt-3 flex gap-3 rounded-[14px] bg-subtle px-4 py-[14px]">
                  <MessageCircle className="mt-[2px] size-[18px] shrink-0 text-whatsapp" strokeWidth={2.2} />
                  <p className="text-[13.5px] leading-[1.45] text-ink-2">
                    Kërkesa hapet gati e shkruar në WhatsApp-in tënd. Ti vetëm shtyp <span className="font-semibold text-ink">Dërgo</span>, pa
                    plotësuar numrin.
                  </p>
                </div>
                <button
                  onClick={confirm}
                  className="mt-3 flex h-[51px] w-full items-center justify-between rounded-[14px] bg-brand px-6 text-[16px] font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99]"
                >
                  Dërgo kërkesën
                  <span className="flex items-center gap-2 text-[13px] font-medium text-white/75">
                    <MessageCircle className="size-[18px]" strokeWidth={2} /> WhatsApp
                  </span>
                </button>
              </div>

              {done && (
                <div className="absolute inset-0 flex flex-col items-center text-center">
                  <div className="mt-2 rounded-[10px] border-[3px] border-brand px-6 py-2 text-brand [animation:stamp_.6s_cubic-bezier(.2,.9,.3,1.2)_both]">
                    <p className="font-display text-[34px] font-semibold leading-none tracking-[0.12em]">DËRGUAR</p>
                    <p className="mt-1 font-mono text-[11px] tracking-[0.2em]">
                      OPTIKA ONE · {String(dayN).padStart(2, "0")}.12 · {time}
                    </p>
                  </div>
                  <p className="mt-6 font-display text-[22px] font-semibold [animation:fade-up_.5s_.35s_ease-out_both]">
                    Faleminderit, {name.trim().split(" ")[0]}!
                  </p>
                  <p className="mt-1 text-[14px] text-ink-2 [animation:fade-up_.5s_.45s_ease-out_both]">
                    Ta konfirmojmë orarin në WhatsApp sa më shpejt.
                  </p>
                  <div className="mt-4 flex items-center gap-6 text-[14px] font-medium text-brand [animation:fade-up_.5s_.55s_ease-out_both]">
                    <button onClick={() => setDone(false)} className="underline-offset-4 hover:underline">
                      ← Ndrysho
                    </button>
                    <button onClick={send} className="underline-offset-4 hover:underline">
                      Dërgoje sërish
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
