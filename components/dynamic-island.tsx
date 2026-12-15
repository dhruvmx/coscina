"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  FolderOpen,
  Pause,
  Play,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { ExtractionResult } from "@/lib/schema";
type IslandProps = {
  busy: boolean;
  result: ExtractionResult | null;
  error: string;
  mode: "demo" | "live";
  paused: boolean;
  onPause: () => void;
  onWorkbench: () => void;
  onRecipes: () => void;
};
export function DynamicIsland({
  busy,
  result,
  error,
  mode,
  paused,
  onPause,
  onWorkbench,
  onRecipes,
}: IslandProps) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const bounds = useRef<{ width: number; height: number } | null>(null);
  const resultKey = result?.metadata.timestamp || "";
  const expanded =
    open || busy || Boolean(resultKey && resultKey !== dismissed);
  const close = () => {
    setOpen(false);
    setDismissed(resultKey);
  };
  useEffect(() => {
    if (!resultKey || busy || open || resultKey === dismissed) return;
    const timer = window.setTimeout(() => setDismissed(resultKey), 4500);
    return () => window.clearTimeout(timer);
  }, [resultKey, busy, open, dismissed]);
  useEffect(() => {
    const anchor = root.current?.parentElement;
    if (!anchor) return;
    let last = window.scrollY;
    let away = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const tick = () => {
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < 2) return;
      const next = innerWidth > 700 && y > 240 && delta > 0 && !expanded;
      if (next !== away) {
        away = next;
        gsap.to(anchor, {
          y: next ? (innerWidth <= 700 ? 110 : -110) : 0,
          autoAlpha: next ? 0 : 1,
          duration: reduced.matches ? 0 : 0.32,
          ease: "power3.out",
          overwrite: true,
        });
      }
      last = y;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(anchor);
      gsap.set(anchor, { clearProps: "transform,opacity,visibility" });
    };
  }, [expanded]);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const next = { width: el.offsetWidth, height: el.offsetHeight };
    const previous = bounds.current;
    bounds.current = next;
    let pageTween: gsap.core.Tween | undefined;
    if (previous && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const main = el.parentElement?.parentElement?.querySelector("main");
      if (
        main &&
        innerWidth <= 650 &&
        scrollY < 240 &&
        previous.height !== next.height
      ) {
        pageTween = gsap.fromTo(
          main,
          { y: previous.height - next.height },
          {
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            overwrite: true,
            clearProps: "transform",
          },
        );
      }
      gsap.fromTo(
        el,
        {
          scaleX: previous.width / next.width,
          scaleY: previous.height / next.height,
        },
        {
          scaleX: 1,
          scaleY: 1,
          duration: 0.65,
          ease: "elastic.out(1,.75)",
          overwrite: true,
        },
      );
      if (expanded)
        gsap.fromTo(
          el.querySelector(".island-details"),
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.35, delay: 0.12, ease: "power3.out" },
        );
    }
    return () => {
      pageTween?.revert();
      gsap.killTweensOf(el);
    };
  }, [expanded, busy, result, error]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const bars = root.current?.querySelectorAll(".island-bars i");
    if (!bars?.length) return;
    const animation = gsap.to(bars, {
      scaleY: busy ? 1.35 : 0.7,
      duration: busy ? 0.35 : 0.9,
      stagger: { each: 0.13, repeat: -1, yoyo: true },
      ease: "sine.inOut",
      paused: paused || media.matches,
    });
    const change = () => {
      if (media.matches || paused) animation.pause();
      else animation.play();
    };
    media.addEventListener("change", change);
    return () => {
      animation.revert();
      media.removeEventListener("change", change);
    };
  }, [busy, paused]);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setDismissed(resultKey);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [resultKey]);
  const status = busy
    ? "Extracting structure"
    : error
      ? "Needs your attention"
      : result
        ? `${result.metadata.records} ${result.metadata.records === 1 ? "record" : "records"} extracted`
        : "Ready to extract";
  return (
    <div className="island-anchor">
      <div
        ref={root}
        className={`dynamic-island ${expanded ? "expanded" : ""} ${!open && result && !busy ? "is-condensed" : ""} ${busy ? "is-busy" : ""} ${error ? "has-error" : ""}`}
      >
        <button
          className="island-trigger"
          aria-label={status}
          aria-expanded={expanded}
          aria-controls="island-details"
          onClick={() => (expanded ? close() : setOpen(true))}
        >
          <span className={"island-symbol " + (result ? "complete" : "")}>
            {result && !busy ? (
              <Check size={15} />
            ) : (
              <span className="island-bars">
                <i />
                <i />
                <i />
                <i />
              </span>
            )}
          </span>
          <span className="island-status" role="status">
            {status}
          </span>
          <span className="island-end">
            {expanded ? <X size={14} /> : <ChevronDown size={15} />}
          </span>
        </button>
        {expanded && (
          <div id="island-details" className="island-details">
            <div className="island-meta">
              <span>{mode === "demo" ? "Local demo" : "Live workspace"}</span>
              <span>
                {busy
                  ? "Processing"
                  : result
                    ? result.metadata.mode
                    : "Standing by"}
              </span>
            </div>
            {busy ? (
              <div className="island-working">
                <span />
                <p>Reading the source…</p>
              </div>
            ) : (
              <>
                {result && (
                  <div className="island-result">
                    <div>
                      <strong>
                        {String(result.metadata.records).padStart(2, "0")}
                      </strong>
                      <span>records</span>
                    </div>
                    <div>
                      <strong>
                        {String(result.metadata.fields).padStart(2, "0")}
                      </strong>
                      <span>fields</span>
                    </div>
                    <div>
                      <strong>
                        {result.metadata.latencyMs}
                        <small>ms</small>
                      </strong>
                      <span>extraction</span>
                    </div>
                  </div>
                )}
                <div className="island-shortcuts">
                  <button
                    onClick={() => {
                      onWorkbench();
                      close();
                    }}
                  >
                    <SlidersHorizontal size={16} />
                    <span>Workbench</span>
                    <ArrowUpRight size={14} />
                  </button>
                  <button
                    onClick={() => {
                      onRecipes();
                      close();
                    }}
                  >
                    <FolderOpen size={16} />
                    <span>Recipes</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </>
            )}
            <button
              className="island-pause"
              aria-pressed={paused}
              onClick={onPause}
            >
              {paused ? <Play size={12} /> : <Pause size={12} />}
              <span>
                {paused ? "Resume ambient motion" : "Pause ambient motion"}
              </span>
              <ChevronDown size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
