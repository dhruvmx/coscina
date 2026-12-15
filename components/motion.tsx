"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import Lenis from "lenis";
import { setScrollEngine } from "@/lib/motion/scroll";

export function Motion() {
  const pathname = usePathname();
  const router = useRouter();
  const curtain = useRef<HTMLDivElement>(null);
  const navigating = useRef(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;
    const setup = () => {
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      setScrollEngine(null);
      if (
        !media.matches &&
        pathname === "/" &&
        matchMedia("(pointer:fine)").matches
      ) {
        lenis = new Lenis({
          duration: 1.05,
          smoothWheel: true,
          anchors: { offset: -100 },
          prevent: (node) =>
            !!node.closest("[data-lenis-prevent],.modal,.code-surface"),
        });
        setScrollEngine(lenis);
        tick = (time) => lenis?.raf(time * 1000);
        gsap.ticker.add(tick);
      }
    };
    setup();
    media.addEventListener("change", setup);
    return () => {
      media.removeEventListener("change", setup);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      setScrollEngine(null);
    };
  }, [pathname]);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (curtain.current)
        gsap.to(curtain.current, {
          scaleY: 0,
          transformOrigin: "50% 0%",
          duration: reduced ? 0 : 0.55,
          ease: "power3.inOut",
        });
      if (!reduced) {
        if (document.querySelector("[data-intro-line]"))
          gsap.from("[data-intro-line]", {
            yPercent: 108,
            rotate: 2,
            duration: 1.05,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform",
          });
        if (document.querySelector("[data-intro-detail]"))
          gsap.from("[data-intro-detail]", {
            y: 18,
            opacity: 0,
            duration: 0.85,
            stagger: 0.07,
            delay: 0.25,
            ease: "power3.out",
            clearProps: "all",
          });
        if (document.querySelector(".hero-instrument"))
          gsap.from(".hero-instrument", {
            opacity: 0,
            scale: 0.94,
            duration: 1.2,
            delay: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        if (
          document.querySelector(".document-page,.access-box,.notfound-layout")
        )
          gsap.from(".document-page,.access-box,.notfound-layout", {
            y: 24,
            opacity: 0.72,
            duration: 0.45,
            ease: "power3.out",
            clearProps: "all",
          });
      }
    });
    navigating.current = false;
    return () => ctx.revert();
  }, [pathname]);
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const el = event.target;
      if (!(el instanceof Element)) return;
      const anchor = el.closest("a");
      if (
        !anchor ||
        anchor.target ||
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-transition")
      )
        return;
      const url = new URL(anchor.href, location.href);
      if (
        url.pathname.startsWith("/dashboard") ||
        url.origin !== location.origin ||
        url.pathname === location.pathname
      )
        return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      if (navigating.current) return;
      navigating.current = true;
      router.prefetch(url.pathname + url.search);
      gsap.fromTo(
        ".curtain-aperture i",
        { x: -45, scaleX: 0.2 },
        {
          x: 0,
          scaleX: 1,
          duration: 0.45,
          stagger: 0.055,
          ease: "power3.inOut",
          overwrite: true,
        },
      );
      gsap.fromTo(
        curtain.current,
        { scaleY: 0, transformOrigin: "50% 100%" },
        {
          scaleY: 1,
          duration: 0.4,
          ease: "power3.inOut",
          onComplete: () => {
            router.push(url.pathname + url.search + url.hash);
          },
        },
      );
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router]);
  return (
    <div className="route-curtain" ref={curtain} aria-hidden="true">
      <div className="curtain-aperture">
        <small>SOURCE → STRUCTURE</small>
        <i />
        <i />
        <i />
        <b>{"{ }"}</b>
      </div>
      <span>
        coscina
        <span className="curtain-dot" />
      </span>
    </div>
  );
}
