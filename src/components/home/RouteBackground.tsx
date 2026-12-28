"use client";

import { useEffect, useRef } from "react";
import styles from "./home.module.css";

type Pt = [number, number];

function splitLabel(label: string): [string, string] {
  const words = label.split(" ");
  if (words.length < 2) return [label, ""];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

export function RouteBackground({ labels }: { labels: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lines = labels.map(splitLabel);
    let w = 1;
    let h = 1;
    let dpr = 1;
    let raf = 0;
    let prev = 0;
    let scroll = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1 : 1.25);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const draw = (ms: number) => {
      const t = ms / 1000;
      const mobile = w < 768;
      scroll += (window.scrollY / h - scroll) * 0.05;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#04070f";
      ctx.fillRect(0, 0, w, h);

      const gx = w * 0.62 + Math.sin(t * 0.2) * w * 0.15;
      const gy = h * 0.42 + Math.cos(t * 0.17) * h * 0.08;
      const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * 0.7);
      glow.addColorStop(0, "rgba(43,108,255,0.20)");
      glow.addColorStop(0.5, "rgba(109,94,246,0.07)");
      glow.addColorStop(1, "rgba(4,7,15,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const cols = mobile ? 22 : 46;
      const rows = mobile ? 20 : 28;
      const focal = Math.max(w * 0.7, h * 0.85);
      const horizon = h * (mobile ? 0.28 : 0.2);
      const cx = w * 0.55;
      const tilt = -0.13 + Math.sin(t * 0.1) * 0.03 + Math.sin(scroll * 0.4) * 0.05;
      const cos = Math.cos(tilt);
      const sin = Math.sin(tilt);
      const travel = t * 0.22 + scroll * 0.25;
      const drift = travel % 1;
      const cycle = Math.floor(travel);
      const step = 0.8;

      const project = (x: number, z: number): Pt => {
        const wave =
          Math.sin(x * 0.28 + t * 0.5) * 0.45 + Math.cos(z * 0.35 - t * 0.4) * 0.4;
        const px = (x * focal) / z;
        const py = ((3.6 - wave) * focal * 0.58) / z;
        return [cx + px * cos - py * sin, horizon + px * sin + py * cos];
      };

      const N = 14;
      const blue = Array.from({ length: N }, () => new Path2D());
      const gold = Array.from({ length: 8 }, () => new Path2D());
      const edges = Array.from({ length: N }, () => new Path2D());
      const tags: { a: Pt; b: Pt; d: Pt; i: number; alpha: number; warm: boolean }[] = [];

      // A light band sweeps diagonally across the yard.
      const sweep = ((t * 1.6) % 44) - 22;

      for (let r = rows - 1; r >= 0; r--) {
        const z0 = 1 + (r + 1 - drift) * step;
        const z1 = z0 + step * 0.86;
        for (let c = 0; c < cols; c++) {
          const x0 = (c - cols / 2) * 1.15;
          const x1 = x0 + 1.02;
          const a = project(x0, z1);
          const b = project(x1, z1);
          const cc = project(x1, z0);
          const d = project(x0, z0);
          const minX = Math.min(a[0], b[0], cc[0], d[0]);
          const maxX = Math.max(a[0], b[0], cc[0], d[0]);
          const minY = Math.min(a[1], b[1], cc[1], d[1]);
          const maxY = Math.max(a[1], b[1], cc[1], d[1]);
          if (maxX < -40 || minX > w + 40 || maxY < -40 || minY > h + 40) continue;

          const mx = (x0 + x1) / 2;
          const mz = (z0 + z1) / 2;
          const band = mx + mz * 0.6 - 6;
          const blueLight = Math.exp(-((band - sweep) ** 2) / 10);
          const blueLight2 = Math.exp(-((band - (sweep + 22 > 22 ? sweep - 22 : sweep + 22)) ** 2) / 14);
          const goldLight = Math.exp(-((band - sweep - 3.2) ** 2) / 0.9);
          const ripple = Math.max(0, Math.sin(mx * 0.3 - mz * 0.4 + t * 0.6)) ** 5;
          const fade = Math.min(1, Math.max(0, (rows * step - mz) / (rows * step * 0.7)));
          const side = mobile ? 0.75 : 0.4 + 0.6 * Math.min(1, Math.max(0, a[0] / w));
          const light = (0.12 + blueLight * 0.9 + blueLight2 * 0.55 + ripple * 0.3) * fade * side;
          const k = Math.min(N - 1, Math.floor(light * N));

          const warm = goldLight * fade * side;
          const path = warm > 0.18 ? gold[Math.min(7, Math.floor(warm * 8))] : blue[k];
          path.moveTo(a[0], a[1]);
          path.lineTo(b[0], b[1]);
          path.lineTo(cc[0], cc[1]);
          path.lineTo(d[0], d[1]);
          path.closePath();

          if (!mobile && z0 < 10) {
            const e = Math.min(9, 16 / z0);
            const edge = edges[k];
            edge.moveTo(d[0], d[1]);
            edge.lineTo(cc[0], cc[1]);
            edge.lineTo(cc[0], cc[1] + e);
            edge.lineTo(d[0], d[1] + e);
            edge.closePath();
          }

          const world = r + cycle;
          const hash = (c * 13 + world * 29) % 31;
          if (hash < (mobile ? 2 : 3) && z0 > 2 && z0 < 13 && lines.length) {
            tags.push({
              a, b, d,
              i: (c + world * 5) % lines.length,
              alpha: Math.min(0.45, 0.1 + light * 0.5),
              warm: warm > 0.18,
            });
          }
        }
      }

      for (let i = 0; i < N; i++) {
        const v = i / N;
        ctx.fillStyle = `hsl(222, 70%, ${3 + v * 12}%)`;
        ctx.fill(edges[i]);
      }
      for (let i = 0; i < N; i++) {
        const v = i / N;
        ctx.fillStyle = `hsl(${222 + v * 8}, ${55 + v * 40}%, ${5 + v * 25}%)`;
        ctx.fill(blue[i]);
      }
      for (let i = 0; i < 8; i++) {
        const v = i / 8;
        ctx.fillStyle = `hsl(42, ${55 + v * 35}%, ${6 + v * 17}%)`;
        ctx.fill(gold[i]);
      }

      ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";
      for (const tag of tags) {
        const { a, b, d } = tag;
        ctx.setTransform(
          (dpr * (b[0] - a[0])) / 100,
          (dpr * (b[1] - a[1])) / 100,
          (dpr * (d[0] - a[0])) / 100,
          (dpr * (d[1] - a[1])) / 100,
          dpr * a[0],
          dpr * a[1],
        );
        ctx.fillStyle = tag.warm
          ? `rgba(255,214,120,${tag.alpha})`
          : `rgba(150,185,255,${tag.alpha})`;
        const [l1, l2] = lines[tag.i];
        ctx.fillText(l1, 8, 44, 84);
        ctx.fillText(l2, 8, 64, 84);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const veil = ctx.createLinearGradient(0, 0, 0, h);
      veil.addColorStop(0, "rgba(4,7,15,0.9)");
      veil.addColorStop(0.3, "rgba(4,7,15,0.2)");
      veil.addColorStop(0.85, "rgba(4,7,15,0.1)");
      veil.addColorStop(1, "rgba(4,7,15,0.7)");
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, w, h);
    };

    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (ms - prev < (w < 768 ? 48 : 32)) return;
      prev = ms;
      draw(ms);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (document.hidden) return;
      if (reduced.matches) draw(4000);
      else raf = requestAnimationFrame(loop);
    };
    const onResize = () => {
      resize();
      if (reduced.matches) draw(4000);
    };

    resize();
    draw(4000);
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", start);
    reduced.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", start);
      reduced.removeEventListener("change", start);
    };
  }, [labels]);

  return <canvas ref={ref} className={styles.backdrop} aria-hidden="true" />;
}
