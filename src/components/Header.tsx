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
  // inner pages have no hero behind the header: keep it compact and solid from the start
  const solid = scrolled || !onHome;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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
      {/* over the hero: no bar at all, just the logo, plain links and one dark button (like the hero's own).
          once you scroll: it gathers into a floating glass capsule. */}
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          className={`mx-auto flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
            solid || open
              ? "mt-2 h-[56px] max-w-[calc(100%-16px)] rounded-full bg-white/75 pl-4 pr-2 shadow-[0_8px_30px_rgb(16_24_40/0.08),inset_0_0_0_1px_rgb(255_255_255/0.6)] ring-1 ring-ink/[0.06] backdrop-blur-xl backdrop-saturate-150 lg:mt-3 lg:h-[64px] lg:max-w-[1200px] lg:pl-6"
              : "mt-0 h-[72px] max-w-[1440px] rounded-none bg-transparent px-5 lg:h-[104px] lg:px-16"
          }`}
        >
          <Logo />
          <nav className="hidden items-center gap-8 lg:flex">
            {LINKS.map((l) => (
              <a
                key={l.id}
                href={withBase(l.href)}
                className={`group relative py-2 text-[14px] font-medium tracking-[-0.005em] transition ${
                  active === l.id ? "text-ink" : "text-ink-2 hover:text-ink"
                }`}
              >
                {l.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left rounded-full bg-ink transition-transform duration-300 ${
                    active === l.id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 lg:gap-5">
            <a href={`tel:${CONTACT.phoneHref}`} className="hidden items-center gap-2 text-[14px] font-medium text-ink-2 transition hover:text-ink xl:flex">
              <Phone className="size-[15px]" />
              {CONTACT.phone}
            </a>
            <Link
              href="/#rezervo"
              className="group flex h-10 items-center gap-2 rounded-full bg-ink pl-4 pr-1.5 text-[14px] font-medium text-white transition hover:bg-brand lg:h-11 lg:gap-3 lg:pl-5"
            >
              <span className="lg:hidden">Rezervo</span>
              <span className="hidden lg:inline">Rezervo kontrollin</span>
              <span className="grid size-7 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45 lg:size-8">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Mbyll menunë" : "Hap menunë"}
              aria-expanded={open}
              className="grid size-10 place-items-center rounded-full bg-white/70 text-ink ring-1 ring-inset ring-ink/10 backdrop-blur transition active:scale-95 lg:hidden"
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
              <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">{String(i + 1).padStart(2, "0")}</span>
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
