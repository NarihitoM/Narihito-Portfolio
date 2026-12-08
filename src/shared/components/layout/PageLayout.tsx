"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { Home, MessageSquareText, ShieldCheck } from "lucide-react";
import { ease, gsap, registerGsap, ScrollTrigger, NO_REDUCED_MOTION_QUERY } from "@/shared/lib/gsap";
import { ModeToggle } from "@/features/portfolio/components/ModeToggle";
import { ScrollToTop } from "@/features/portfolio/components/ScrollToTop";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { getLenisInstance } from "@/shared/lib/lenis";
import { useLenisLock } from "@/shared/hooks/useLenisLock";
import { WipeVeil, playDrawerVeil } from "@/shared/components/ui/WipeVeil";
import type { PageLayoutProps } from "@/shared/types/types";

const NAV_LINKS = ["About", "Skills", "Experience", "Projects", "Events", "Certificates", "Games", "Testimonials", "Contact"];
const ROUTED_LINKS = ["About", "Skills", "Experience", "Projects", "Events", "Certificates", "Games", "Testimonials"];

function DirectionLabel({ text }: { text: string }) {
  return text.split(/([←→])/).map((part, i) =>
    part === "←" || part === "→" ? (
      <span
        key={i}
        className={`inline-block transition-transform duration-300 ${part === "←" ? "group-hover:-translate-x-1.5" : "group-hover:translate-x-1.5"}`}
      >
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function PageLayout({
  children,
  backLink,
  backHref,
  breadcrumb,
  eyebrow,
  title,
  deck,
  meta,
  metaLoading = false,
  metaError = false,
  prev,
  next,
}: PageLayoutProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const veilPanelRef = useRef<HTMLDivElement>(null);
  const openedOnce = useRef(false);
  const isAnimating = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const pathname = usePathname();
  useLenisLock(menuOpen);

  useEffect(() => {
    const lenis = getLenisInstance();
    if (lenis) lenis.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  useGSAP(
    () => {
      registerGsap();
      const headerEl = pageRef.current?.querySelector("header") as HTMLElement | null;
      if (!headerEl) return;

      const trigger = ScrollTrigger.create({
        trigger: document.body,
        start: "top -80",
        onUpdate: (self) => {
          gsap.killTweensOf(headerEl);
          if (self.direction === 1 && self.scroll() > 80) {
            gsap.to(headerEl, {
              backdropFilter: "blur(12px)",
              boxShadow: "0 1px 0 var(--color-border-glow-soft)",
              duration: 0.3,
              ease: ease.interaction,
              overwrite: true,
            });
          } else if (self.scroll() <= 80) {
            gsap.to(headerEl, {
              backdropFilter: "blur(0px)",
              boxShadow: "none",
              duration: 0.3,
              ease: ease.interaction,
              overwrite: true,
            });
          }
        },
      });

      return () => {
        trigger.kill();
        gsap.killTweensOf(headerEl);
      };
    },
    { scope: pageRef },
  );

  useGSAP(
    () => {
      registerGsap();

      const mm = gsap.matchMedia();

      mm.add(NO_REDUCED_MOTION_QUERY, () => {
        gsap.from("[data-page-title]", {
          opacity: 0,
          y: 40,
          duration: 0.9,
          ease: ease.splitReveal,
          delay: 0.2,
        });

        gsap.from("[data-page-deck]", {
          opacity: 0,
          y: 20,
          duration: 0.7,
          ease: ease.entrance,
          delay: 0.4,
        });

        gsap.from("[data-meta-item]", {
          opacity: 0,
          y: 12,
          duration: 0.5,
          ease: ease.entrance,
          stagger: 0.06,
          delay: 0.5,
        });
      });

      return () => mm.revert();
    },
    { scope: pageRef },
  );

  useGSAP(
    () => {
      const drawer = drawerRef.current;
      const veil = veilRef.current;
      const panel = veilPanelRef.current;
      if (!drawer || !veil || !panel) return;
      if (!menuOpen && !openedOnce.current) return;
      openedOnce.current = true;

      const items = drawer.querySelectorAll("[data-drawer-item]");
      isAnimating.current = true;
      setIsBusy(true);
      const timeline = playDrawerVeil({ drawer, veil, panel, items, open: menuOpen });
      timeline.eventCallback("onComplete", () => {
        isAnimating.current = false;
        setIsBusy(false);
      });

      return () => {
        timeline.kill();
      };
    },
    { dependencies: [menuOpen] },
  );

  return (
    <div ref={pageRef} className="flex min-h-screen flex-col">
      <header className="fixed top-[var(--birthday-banner,0px)] z-50 w-full bg-bg-panel h-[60px] md:h-[72px] flex items-center justify-between px-5 md:px-12">
        <Link href="/" className="block h-8 w-8 md:h-9 md:w-9 overflow-hidden rounded-full">
          <Image
            src="/img/Narihito.jpg"
            alt="Narihito"
            width={36}
            height={36}
            className="h-full w-full object-cover"
            priority
          />
        </Link>

        <nav className="hidden xl:flex items-center gap-7 2xl:gap-9">
          <ul className="flex items-center gap-6 2xl:gap-8">
            {NAV_LINKS.map((link) => {
              const href = `/${ROUTED_LINKS.includes(link) ? link.toLowerCase() : `#${link.toLowerCase()}`}`;
              const isActive = pathname === `/${link.toLowerCase()}`;
              return (
                <li key={link}>
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`group relative whitespace-nowrap font-body fs-14 font-medium transition-colors ${
                      isActive ? "text-text-primary" : "text-text-secondary"
                    }`}
                  >
                    {link}
                    {isActive ? (
                      <span className="absolute -bottom-1 left-0 h-px w-full bg-text-primary" />
                    ) : (
                      <span className="absolute -bottom-1 left-0 h-px w-0 bg-text-primary transition-all duration-300 ease-out group-hover:w-full" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <ModeToggle />
          <Link
            href="/resume/Narihito CV.pdf"
            className="flex items-center justify-center rounded-[4px] bg-violet px-5 py-2.5 font-body fs-13 font-semibold text-wire"
          >
            Download CV
          </Link>
        </nav>

        <div className="flex xl:hidden items-center gap-2">
          <ModeToggle />
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            disabled={isBusy}
            onClick={() => {
              if (menuOpen || isAnimating.current) return;
              setMenuOpen(true);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-chip text-text-primary transition-opacity disabled:opacity-50"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
        </div>
      </header>

      <WipeVeil veilRef={veilRef} panelRef={veilPanelRef} diagonal={false} />

      <div
        ref={drawerRef}
        data-lenis-prevent
        className="no-scrollbar a11y-drawer fixed left-0 top-0 z-[60] hidden flex-col overflow-y-auto overscroll-contain bg-bg-panel-solid px-5 pt-18 pb-8 xl:hidden"
      >
        <button
          type="button"
          aria-label="Close menu"
          disabled={isBusy}
          onClick={() => {
            if (!menuOpen || isAnimating.current) return;
            setMenuOpen(false);
          }}
          className="absolute top-[8px] right-5 flex h-11 w-11 items-center justify-center rounded-full bg-chip text-text-primary transition-[transform,opacity] active:scale-90 disabled:opacity-50"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="m-auto flex w-full flex-col items-end gap-5 pr-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === `/${link.toLowerCase()}`;
            const href = `/${ROUTED_LINKS.includes(link) ? link.toLowerCase() : `#${link.toLowerCase()}`}`;
            const navigatesAway = href.split(/[?#]/)[0] !== pathname;
            return (
              <Link
                key={link}
                data-drawer-item
                href={href}
                onClick={() => {
                  if (!navigatesAway) setMenuOpen(false);
                }}
                onTouchStart={() => {}}
                aria-current={isActive ? "page" : undefined}
                className={`wave-link${isActive ? " is-active" : ""} shrink-0 font-display text-[clamp(32px,9vw,52px)] font-bold uppercase leading-[1.08] tracking-[-0.02em]`}
              >
                {link.split("").map((char, i) => (
                  <span key={i} className="wave-char" style={{ transitionDelay: `${i * 35}ms` }}>
                    {char}
                  </span>
                ))}
              </Link>
            );
          })}

          <div data-drawer-item className="shrink-0 pt-4">
            <Link
              href="/resume/Narihito CV.pdf"
              className="flex items-center justify-center rounded-[4px] bg-violet px-7 py-4 font-body fs-15 font-semibold text-wire"
            >
              Download CV
            </Link>
          </div>
        </div>
      </div>

      <div className="h-[84px] md:h-[100px]" />

      <div className="flex flex-1 flex-col">
      <div className="sticky top-[calc(60px+var(--birthday-banner,0px))] md:top-[calc(72px+var(--birthday-banner,0px))] z-40 flex items-center justify-between gap-3 px-5 md:px-10 lg:px-[120px] py-4 md:py-[18px]">
        <Link
          href={backHref}
          className="group font-mono text-[12px] text-text-secondary transition-[color,transform] duration-150 ease-out hover:text-text-primary active:scale-95 active:text-violet"
        >
          <span className="inline-block transition-transform duration-300 ease-out group-hover:-translate-x-1 group-active:-translate-x-1.5">←</span> {backLink}
        </Link>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted">
          <Link href="/" aria-label="Home" className="text-text-secondary transition-colors hover:text-text-primary">
            <Home size={12} />
          </Link>
          {breadcrumb.replace(/^HOME\s*\/\s*/i, "/ ")}
        </span>
      </div>

      <div className="flex flex-col gap-6 md:gap-7 px-5 md:px-10 lg:px-[120px] pt-6 md:pt-12">
        <p className="font-mono fs-15 md:text-[17px] font-medium uppercase tracking-[3px] text-violet">
          {eyebrow}
        </p>
        <h1
          data-page-title
          className="font-display fs-32 md:text-[52px] lg:text-[76px] font-semibold leading-[1.05] md:leading-[1.02] lg:leading-[0.98] tracking-[-1px] md:tracking-[-2px] lg:tracking-[-3px] text-text-primary max-w-[1080px]"
        >
          {title}
        </h1>
        <p
          data-page-deck
          className="font-body fs-16 md:text-[18px] lg:text-[19px] leading-[1.55] text-text-secondary max-w-[760px]"
        >
          {deck}
        </p>
      </div>

      <div className="flex flex-wrap gap-x-8 md:gap-x-12 gap-y-4 px-5 md:px-10 lg:px-[120px] pt-8 md:pt-12">
        {meta.map((item) => (
          <div key={item.key} data-meta-item className="flex flex-col gap-2">
            <span className="font-mono text-[10px] text-text-muted">{item.key}</span>
            {metaLoading ? (
              <Skeleton className="h-3 w-20" />
            ) : metaError ? (
              <span className="font-mono text-[12px] text-text-secondary">-</span>
            ) : (
              <span className="font-mono text-[12px] text-text-secondary">{item.value}</span>
            )}
          </div>
        ))}
      </div>

      <div className="px-5 md:px-10 lg:px-[120px] pt-8 md:pt-12">
        <div className="h-px w-full bg-border-glow-soft" />
      </div>

      <div className="flex-1 px-5 md:px-10 lg:px-[120px] pt-8 md:pt-20 pb-16 md:pb-24">
        {children}
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:gap-6 bg-bg-alt px-5 md:px-10 lg:px-[120px] pt-6 md:pt-10 pb-12">
        <Link
          href={prev.href}
          className="group flex-1 flex flex-col gap-3 py-6 md:border-l-2 md:border-violet md:pl-10 md:py-2"
        >
          <span className="font-mono text-[11px] text-text-muted group-hover:text-text-primary transition-colors">
            <DirectionLabel text={prev.direction} />
          </span>
          <span className="font-display fs-24 md:text-[28px] font-semibold text-text-primary">
            {prev.title}
          </span>
        </Link>
        <Link
          href={next.href}
          className="group flex-1 flex flex-col gap-3 border-t border-border-glow-soft py-6 md:border-t-0 md:border-r-2 md:border-r-violet md:pr-10 md:py-2 md:text-right md:items-end"
        >
          <span className="font-mono text-[11px] text-text-muted group-hover:text-text-primary transition-colors">
            <DirectionLabel text={next.direction} />
          </span>
          <span className="font-display fs-24 md:text-[28px] font-semibold text-text-primary">
            {next.title}
          </span>
        </Link>
      </div>
      </div>

      <footer className="mt-auto bg-bg-alt px-5 md:px-10 lg:px-[120px] pt-10 md:pt-14 pb-16">
        <div className="h-px w-full bg-border-glow-soft" />
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between pt-5 font-mono text-[11px] md:text-[12px] text-text-muted">
          <div className="flex flex-col gap-1.5">
            <span>© {new Date().getFullYear()} Narihito. All rights reserved.</span>
            <span>Designed &amp; developed by Narihito.</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/feedback"
              className="flex w-fit items-center gap-2 rounded-xl bg-chip px-3.5 py-2.5 text-text-secondary transition-all duration-200 hover:-translate-y-1 hover:bg-violet/15 hover:text-violet"
            >
              <MessageSquareText size={14} />
              Feedback
            </Link>
            <Link
              href="/privacy"
              className="flex w-fit items-center gap-2 rounded-xl bg-chip px-3.5 py-2.5 text-text-secondary transition-all duration-200 hover:-translate-y-1 hover:bg-violet/15 hover:text-violet"
            >
              <ShieldCheck size={14} />
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>

      <ScrollToTop />
    </div>
  );
}
