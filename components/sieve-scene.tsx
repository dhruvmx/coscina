"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Braces, Globe2 } from "lucide-react";
import { demoProduct } from "@/data/demo-product";
export function SieveScene({ paused = false }: { paused?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const pauseState = useRef(paused);
  useEffect(() => { pauseState.current = paused; }, [paused]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let pointerX = 0,
      pointerY = 0;
    const layers = Array.from(el.querySelectorAll<HTMLElement>(".sieve-layer"));
    const particles = Array.from(
      el.querySelectorAll<HTMLElement>(".signal-packet"),
    );
    const setFloat = gsap.quickSetter(
      el.querySelector(".sieve-float"),
      "y",
      "px",
    );
    const setRotation = gsap.quickSetter(
      el.querySelector(".sieve-perspective"),
      "rotateZ",
      "deg",
    );
    const phase = { value: 0 };
    gsap.set(el.querySelector(".sieve-perspective"), {
      rotationX: 57,
      rotationY: 0,
      rotationZ: -28,
    });
    layers.forEach((layer, i) => gsap.set(layer, { z: (i - 1) * 70 }));
    const heroHeight = el.closest(".hero")?.clientHeight || 900;
    const tick = () => {
      if (pauseState.current || media.matches || !visible || document.hidden) return;
      const time = phase.value += Math.min(gsap.ticker.deltaRatio() / 60, .05);
      setFloat(Math.sin(time * 0.55) * 11 + pointerY * 4);
      setRotation(-28 + Math.sin(time * 0.22) * 2 + pointerX * 3);
      layers.forEach((layer, i) =>
        gsap.set(layer, {
          z:
            (i - 1) * (70 + Math.min(1, window.scrollY / heroHeight) * 85) +
            Math.sin(time * 0.55 + i * 0.4) * 5,
        }),
      );
      particles.forEach((particle, i) => {
        const p = (time * 0.09 + i * 0.25) % 1;
        gsap.set(particle, {
          y: (p - 0.5) * 220,
          x: Math.sin(p * Math.PI * 2 + i) * 18,
          opacity: Math.sin(p * Math.PI),
        });
      });
    };
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointerX = (e.clientX - r.left) / r.width - 0.5;
      pointerY = (e.clientY - r.top) / r.height - 0.5;
    };
    const leave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.set([...layers, ...particles], { clearProps: "transform,opacity" });
    };
  }, []);
  return (
    <div className="hero-instrument" ref={root} aria-hidden="true">
      <div className="instrument-halo" />
      <div className="instrument-orbit orbit-one" />
      <div className="instrument-orbit orbit-two" />
      <div className="sieve-float">
        <div className="sieve-perspective">
          <div className="sieve-layer layer-bottom">
            <div className="sieve-rails">
              {[1, 2, 3, 4].map((i) => (
                <i key={i} />
              ))}
            </div>
          </div>
          <div className="sieve-layer layer-middle">
            <div className="sieve-matrix">
              {Array.from({ length: 36 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>
          <div className="sieve-layer layer-top">
            <div className="sieve-top-mark">
              <span />
              <span />
              <span />
              <b />
            </div>
            <div className="sieve-edge-label">SOURCE / SIGNAL</div>
          </div>
        </div>
      </div>
      <div className="instrument-chip source-chip">
        <div className="fragment-label">
          <Globe2 size={12} />
          <span>DEMO HTML</span>
          <span>···</span>
        </div>
        <code>
          <span>&lt;h2&gt;</span>
          {demoProduct.name}
          <span>&lt;/h2&gt;</span>
        </code>
        <code>
          <span>&lt;span&gt;</span>${demoProduct.price}.00
          <span>&lt;/span&gt;</span>
        </code>
      </div>
      <div className="instrument-chip result-chip">
        <div className="fragment-label">
          <Braces size={12} />
          <span>STRUCTURED JSON</span>
          <i />
        </div>
        <code>
          <span>name: </span>&quot;{demoProduct.name}&quot;
        </code>
        <code>
          <span>price: </span>
          {demoProduct.price}
        </code>
      </div>
      <div className="signal-packet packet-one">name</div>
      <div className="signal-packet packet-two">&lt;/&gt;</div>
      <div className="signal-packet packet-three">price</div>
      <div className="signal-packet packet-four">89</div>
      <div className="instrument-coordinates">
        <span>THE BUNDLED CATALOG</span>
        <span>ONE FIELD AT A TIME</span>
      </div>
    </div>
  );
}
