"use client";
import { useRef, useEffect } from "react";
import { gsap } from "gsap";

// Each strand starts scattered, bends around a common axis, then joins one of four lanes.
export function Stream({ paused = false }: { paused?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      w = 0,
      h = 0,
      t = 0,
      aim = 0.58,
      focus = 0.58,
      previous = 0;
    const draw = () => {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const rows = w < 500 ? 64 : 106,
        cols = w < 500 ? 124 : 210;
      const phase = Math.sin(t * 0.47) * 0.37 + (focus - 0.58) * 0.9;
      for (let j = 0; j < cols; j++) {
        const u = j / cols,
          f = (u * 3.6 + t * 0.095) % 1,
          x = (j + f) / cols,
          blend = Math.min(1, Math.max(0, (x - 0.62) * 3.4)),
          b = blend * blend * (3 - 2 * blend);
        const amp = (0.15 + 0.2 * Math.sin(Math.PI * x)) * (1 - b);
        const axis = 0.5 + 0.14 * Math.cos(x * 7.6 + phase * 1.7) * (1 - b);
        const angle = x * 6.4 - 1.4 + phase;
        const fade = Math.min(1, x * 8, (1 - x) * 8);
        const sweep = Math.exp(-Math.pow((x - focus) * 18, 2));
        for (let i = 0; i < rows; i++) {
          const v = i / (rows - 1),
            r = v * 2 - 1;
          const theta =
            angle + r * 1.7 + Math.sin(x * 7 + r * 2 + t * 0.28) * 0.6;
          const jitter = Math.pow(Math.max(0, 1 - x * 2.6), 2);
          const depth = Math.cos(theta) * r;
          const xx =
            x +
            depth * 0.12 * (1 - b) +
            jitter * 0.17 * Math.sin(i * 894 + j * 54);
          const y =
            axis +
            amp *
              (Math.sin(theta) * r + 0.18 * Math.sin(r * 5 + x * 7 + phase)) +
            b *
              ((Math.floor(v * 3.999) - 1.5) * 0.071 +
                (((v * 4) % 1) - 0.5) * 0.018) +
            jitter * 0.34 * Math.sin(i * 72 + j * 984);
          const peak = Math.pow(Math.abs(r), 5);
          const size =
            (w < 500 ? 0.78 : 1.04) *
            (0.98 + peak * 0.85 + depth * 0.48 + sweep * 0.65);
          ctx.globalAlpha = Math.max(
            0,
            Math.min(
              1,
              fade *
                (0.39 + 0.33 * depth + 0.35 * peak + 0.28 * sweep) *
                (1 - b * 0.48),
            ),
          );
          ctx.fillStyle =
            sweep > 0.32 ? "#a9d9ff" : i % 7 === 0 ? "#90b9e3" : "#edf3ff";
          ctx.fillRect(xx * w, y * h, size, size);
        }
      }
    };
    let lastY = window.scrollY,
      resume = 0;
    const tick = (now: number, delta: number) => {
      if (lastY !== window.scrollY) {
        lastY = window.scrollY;
        resume = now + 0.18;
      }
      if (
        now < resume ||
        !visible ||
        media.matches ||
        paused ||
        now - previous < 0.031
      )
        return;
      previous = now;
      t += Math.min(0.06, delta * 0.002);
      focus += (aim - focus) * 0.13;
      draw();
    };
    const resize = new ResizeObserver(() => {
      w = el.clientWidth;
      h = el.clientHeight;
      const d = Math.min(2, devicePixelRatio);
      el.width = w * d;
      el.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      draw();
    });
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    const move = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      aim = Math.max(
        0.04,
        Math.min(0.96, (e.clientX - rect.left) / rect.width),
      );
    };
    resize.observe(el);
    observer.observe(el);
    el.addEventListener("pointermove", move);
    gsap.ticker.add(tick);
    return () => {
      resize.disconnect();
      observer.disconnect();
      gsap.ticker.remove(tick);
      el.removeEventListener("pointermove", move);
    };
  }, [paused]);
  return <canvas ref={ref} aria-hidden="true" className="stream" />;
}
