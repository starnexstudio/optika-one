"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { Button } from "./ui";
import { CONTACT, WA_HELLO, waLink } from "@/lib/data";
import { withBase } from "@/lib/base";

// every link works from any page: sections live on the home page, the catalogue has its own page
const LINKS = [
  { id: "koleksioni", label: "Dyqani", href: "/koleksioni" },
  { id: "optike", label: "Syze optike", href: "/koleksioni?lloji=optike" },
  { id: "dielli", label: "Syze dielli", href: "/koleksioni?lloji=dielli" },
  { id: "sherbimet", label: "Kontrolli i shikimit", href: "/#sherbimet" },
  { id: "vizito", label: "Kontakt", href: "/#vizito" },
];

// the phone menu lists every stop
const MOBILE_LINKS = [
  { id: "koleksioni", label: "Dyqani", href: "/koleksioni" },
  { id: "optike", label: "Syze optike", href: "/koleksioni?lloji=optike" },
  { id: "dielli", label: "Syze dielli", href: "/koleksioni?lloji=dielli" },
  { id: "gjej-kornizen", label: "Gjej kornizën", href: "/#gjej-kornizen" },
  { id: "sherbimet", label: "Kontrolli i shikimit", href: "/#sherbimet" },
  { id: "rezervo", label: "Rezervo një orar", href: "/#rezervo" },
  { id: "vizito", label: "Na vizito", href: "/#vizito" },
];

export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-[10px] lg:gap-3 ${className}`} aria-label="Optika One — kreu">
      <Image
        src={light ? "/images/logo/optika-one-symbol-white.webp" : "/images/logo/optika-one-symbol.webp"}
        alt=""
        width={44}
        height={40}
        className="h-[30px] w-auto lg:h-[40px]"
        style={{ width: "auto" }}
        priority
      />
      <Image
        src={light ? "/images/logo/optika-one-wordmark-white.webp" : "/images/logo/optika-one-wordmark.webp"}
        alt="Optika One"
        width={131}
        height={26}
        className="h-[20px] w-auto lg:h-[26px]"
        style={{ width: "auto" }}
        priority
      />
    </Link>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const onHome = path === "/";
  const [active, setActive] = useState(onHome ? "" : path.startsWith("/koleksioni") ? "koleksioni" : "");
  const [open, setOpen] = useState(false);
  // over the hero photo the header is light on dark; past it, the usual white bar
  const [overHero, setOverHero] = useState(onHome);
  // inner pages have no hero behind the header: keep it compact and solid from the start
  const solid = scrolled || !onHome;
  const dark = overHero && !open;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const hero = onHome ? document.getElementById("top") : null;
      if (!hero) return setOverHero(false);
      // dark photo until the hero's white "counter" covers the screen (Hero.tsx: from ~75 % of its scroll)
      const r = hero.getBoundingClientRect();
      const p = -r.top / Math.max(1, hero.offsetHeight - window.innerHeight);
      setOverHero(r.bottom > 90 && p < 0.75);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    if (onHome) LINKS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [onHome]);

  // lock the page while the phone menu is open
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    document.documentElement.toggleAttribute("data-menu-open", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          open
            ? "bg-white"
            : dark
              ? scrolled
                ? "bg-[rgb(8_12_24/0.35)] backdrop-blur-xl"
                : "bg-transparent"
              : solid
                ? "bg-white/90 shadow-[0_1px_0_rgb(16_24_40/0.06)] backdrop-blur-xl"
                : "bg-white/0"
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1440px] items-center justify-between px-5 transition-all duration-300 lg:px-16 ${
            solid ? "h-[64px] lg:h-[76px]" : "h-[72px] lg:h-[120px]"
          }`}
        >
          <Logo light={dark} />
          <nav
            className={`hidden items-center gap-1 rounded-full p-[6px] ring-1 transition-colors lg:flex ${
              dark ? "bg-white/10 ring-white/15 backdrop-blur-md" : "bg-subtle ring-line/70"
            }`}
          >
            {LINKS.map((l) => (
              <a
                key={l.id}
                href={withBase(l.href)}
                className={`rounded-full px-[18px] py-[10px] text-[14px] font-medium transition ${
                  dark
                    ? "text-white/80 hover:text-white"
                    : active === l.id
                      ? "bg-white text-ink shadow-[0_2px_8px_rgb(16_24_40/0.08)]"
                      : "text-ink-2 hover:text-ink"
                }`}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 lg:gap-6">
            <a href={`tel:${CONTACT.phoneHref}`} className={`hidden text-[14px] font-medium transition xl:block ${dark ? "text-white/80 hover:text-white" : "text-ink-2 hover:text-ink"}`}>
              {CONTACT.phone}
            </a>
            <Button href="/#rezervo" className="!h-10 !rounded-[12px] !px-4 text-[14px] lg:!h-[51px] lg:!rounded-[14px] lg:!px-6 lg:text-[16px]">
              <span className="lg:hidden">Rezervo</span>
              <span className="hidden lg:inline">Rezervo kontrollin</span>
            </Button>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Mbyll menunë" : "Hap menunë"}
              aria-expanded={open}
              className={`grid size-10 place-items-center rounded-[12px] ring-1 ring-inset transition active:scale-95 lg:hidden ${
                dark ? "bg-white/10 text-white ring-white/20 backdrop-blur-md" : "bg-subtle text-ink ring-line"
              }`}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* phone menu */}
      <div
        className={`fixed inset-0 z-40 flex flex-col bg-white px-5 pb-8 pt-[88px] transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
        aria-hidden={!open}
      >
        <nav className="flex flex-col">
          {MOBILE_LINKS.map((l, i) => (
            <a
              key={l.id}
              href={withBase(l.href)}
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
              className="flex items-baseline gap-4 border-b border-line py-[14px] transition-[transform,opacity] duration-500"
              style={{ transform: open ? "none" : "translateY(12px)", opacity: open ? 1 : 0, transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
            >
              <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">{String(i + 2).padStart(2, "0")}</span>
              <span className="font-display text-[26px] font-semibold tracking-[-0.02em]">{l.label}</span>
            </a>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <Button href={waLink(WA_HELLO)} variant="whatsapp" className="w-full !justify-between" >
            Na shkruaj në WhatsApp <ArrowUpRight className="size-5" />
          </Button>
          <Button href={`tel:${CONTACT.phoneHref}`} variant="secondary" className="w-full !justify-between">
            {CONTACT.phone} <Phone className="size-5" />
          </Button>
          <p className="mt-2 text-center text-[13px] text-ink-3">
            {CONTACT.street}, {CONTACT.city} · E hënë – E shtunë 09:00 – 20:00
          </p>
        </div>
      </div>
    </>
  );
}
