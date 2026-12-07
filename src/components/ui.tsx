"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Fades/slides children in once they enter the viewport. */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "span" | "section";
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`reveal ${shown ? "in " : ""}${className}`} style={{ "--d": `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  );
}

type BtnProps = {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "secondary" | "whatsapp" | "ghost-light";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
};

const styles: Record<NonNullable<BtnProps["variant"]>, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover shadow-[0_8px_20px_rgb(1_53_166/0.25)]",
  secondary: "bg-white text-ink ring-1 ring-inset ring-line-strong hover:ring-ink hover:bg-subtle",
  whatsapp: "bg-whatsapp text-ink hover:brightness-95 shadow-[0_8px_20px_rgb(37_211_102/0.25)]",
  "ghost-light": "bg-white/10 text-white ring-1 ring-inset ring-white/25 hover:bg-white/15",
};

export function Button({ children, href, variant = "primary", className = "", onClick, type = "button" }: BtnProps) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-[14px] px-6 h-[51px] text-[16px] font-semibold leading-none whitespace-nowrap transition duration-200 active:scale-[0.98] ${styles[variant]} ${className}`;
  if (href?.startsWith("/"))
    return (
      <Link href={href} className={cls} onClick={onClick}>
        {children}
      </Link>
    );
  if (href)
    return (
      <a
        href={href}
        className={cls}
        onClick={onClick}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  return (
    <button type={type} className={cls} onClick={onClick}>
      {children}
    </button>
  );
}

export function SectionHead({ index, label, right, dark = false }: { index: string; label: string; right?: string; dark?: boolean }) {
  return (
    <div className={`flex items-start justify-between gap-6 ${dark ? "text-white/55" : "text-ink-3"}`}>
      <span className="overline">
        {index} — {label}
      </span>
      {right && <span className="overline hidden text-right sm:block">{right}</span>}
    </div>
  );
}
