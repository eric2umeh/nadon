"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Phone, type LucideIcon } from "lucide-react";
import { Block3D, type BlockShape } from "./Block3D";
import { mix, scrollToProgress, smooth, span, usePinnedProgress, useReducedMotion } from "./scroll";
import styles from "./home.module.css";

export type Morph = "container" | "route" | "unfold" | "flip";

type Action = { href: string; label: string; external?: boolean };

const DEMO_START = 0.46;
const DEMO_END = 0.95;

export function Chapter({
  id,
  primary = false,
  reverse = false,
  accent,
  morph,
  shape,
  icon,
  eyebrow,
  line1,
  line2,
  text,
  actions,
  watch,
  extra,
  blockLabel,
  blockDetail,
  captions,
  steps,
  captionAt,
  illustration,
  panel,
  demo,
}: {
  id: string;
  primary?: boolean;
  reverse?: boolean;
  accent: string;
  morph: Morph;
  shape: BlockShape;
  icon: LucideIcon;
  eyebrow: string;
  line1: string;
  line2: string;
  text: string;
  actions: Action[];
  watch: string;
  extra?: ReactNode;
  blockLabel: string;
  blockDetail: string;
  captions: string[][];
  steps: number;
  captionAt: number[];
  illustration: string;
  panel: (active: boolean) => ReactNode;
  demo: (step: number) => ReactNode;
}) {
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const shellBody = useRef<HTMLDivElement>(null);
  const work = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);

  const lastStep = steps - 1;
  const active = reduced || phase >= 1;
  const step = reduced ? lastStep : Math.max(0, phase - 1);
  const captionIndex = captionAt.reduce((found, at, i) => (step >= at ? i : found), 0);

  const show = (el: HTMLElement, o: number) => {
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o <= 0.001 ? "hidden" : "visible";
  };

  usePinnedProgress(
    section,
    (p) => {
      const st = stage.current, it = intro.current, an = anchor.current, bl = block.current;
      const sh = shell.current, sb = shellBody.current, wk = work.current, cp = caption.current;
      if (!st || !it || !an || !bl || !sh || !sb || !wk || !cp) return;

      const nextStep = p < 0.27 ? 0 : 1 + Math.min(lastStep, Math.floor(span(p, DEMO_START, DEMO_END) * steps));
      setPhase((cur) => (cur === nextStep ? cur : nextStep));

      if (bar.current) bar.current.style.transform = `scaleX(${p})`;

      const out = smooth(span(p, 0.06, 0.15));
      show(it, 1 - out);
      it.style.transform = `translate3d(0, ${-40 * out}px, 0)`;

      const leave = smooth(span(p, 0.12, 0.21));
      show(bl, 1 - leave);
      const W = st.clientWidth;
      const H = st.clientHeight;
      const mobile = W < 900;
      const sr = st.getBoundingClientRect();
      const ar = an.getBoundingClientRect();
      const ax = ar.left - sr.left + ar.width / 2;
      const ay = ar.top - sr.top + ar.height / 2;
      const dx = (W / 2 - ax) * leave * 0.5;
      const dy = (H / 2 - ay) * leave * 0.5;
      const blockMotion: Record<Morph, string> = {
        container: `scale(${mix(1, 1.25, leave)}) rotateY(${leave * 40}deg)`,
        route: `translateX(${leave * (reverse ? 80 : -80)}px) rotate(${-leave * 8}deg) scale(${mix(1, 0.8, leave)})`,
        unfold: `rotateX(${leave * 50}deg) scaleY(${mix(1, 1.2, leave)})`,
        flip: `rotateY(${leave * 90}deg) scale(${mix(1, 0.9, leave)})`,
      };
      bl.style.transform = `translate3d(${dx}px, ${dy}px, 0) perspective(900px) ${blockMotion[morph]}`;

      // Intermediate panel.
      const open = smooth(span(p, 0.15, 0.25));
      const grow = smooth(span(p, 0.36, 0.45));
      const gone = morph === "flip" ? smooth(span(p, 0.37, 0.41)) : smooth(span(p, 0.42, 0.46));
      const shellO = smooth(span(p, 0.14, 0.19)) * (1 - gone);
      show(sh, shellO);

      const panelSize: Record<Morph, [number, number]> = {
        container: [720, 440],
        route: [820, 420],
        unfold: [520, 520],
        flip: [360, 500],
      };
      const pw = Math.min(panelSize[morph][0], W - (mobile ? 24 : 64));
      const ph = Math.min(panelSize[morph][1], H - (mobile ? 110 : 60));

      if (shellO > 0.001) {
        const wl = wk.offsetLeft, wt = wk.offsetTop, ww = wk.offsetWidth, wh = wk.offsetHeight;
        let w = mix(120, pw, open);
        let h = mix(120, ph, open);
        let cx = mix(ax, W / 2, open);
        let cy = mix(ay, H / 2, open);
        w = mix(w, ww, grow);
        h = mix(h, wh, grow);
        cx = mix(cx, wl + ww / 2, grow);
        cy = mix(cy, wt + wh / 2, grow);
        sh.style.width = `${w}px`;
        sh.style.height = `${h}px`;
        const rot =
          morph === "flip"
            ? `rotateY(${mix(-90, 0, open) + grow * 60}deg)`
            : morph === "unfold"
              ? `rotateX(${mix(-70, 0, open)}deg)`
              : morph === "route"
                ? `rotateZ(${mix(-6, 0, open)}deg)`
                : "";
        sh.style.transform = `translate3d(${cx - w / 2}px, ${cy - h / 2}px, 0) perspective(1200px) ${rot}`;
        sb.style.width = `${pw}px`;
        sb.style.height = `${ph}px`;
        sb.style.opacity = (smooth(span(p, 0.2, 0.26)) * (1 - smooth(span(p, 0.37, 0.43)))).toFixed(3);
        sb.style.transform = `scale(${mix(1, 1.15, grow)})`;

        const doors = smooth(span(p, 0.17, 0.27));
        sh.style.setProperty("--open", doors.toFixed(3));
        const travel = smooth(span(p, 0.25, 0.35));
        sh.style.setProperty("--travel", travel.toFixed(3));
        const ship = sb.querySelector<HTMLElement>("[data-route-ship]");
        const path = ship ? sb.querySelector<SVGPathElement>("path") : null;
        if (ship && path) {
          const pt = path.getPointAtLength(path.getTotalLength() * travel);
          ship.style.left = `${(pt.x / 600) * 100}%`;
          ship.style.top = `${(pt.y / 260) * 100}%`;
        }
      }

      const reveal = smooth(span(p, 0.37, 0.46));
      show(wk, smooth(span(p, 0.37, 0.41)));
      if (reveal < 1) {
        const r = 1 - reveal;
        const ww = wk.offsetWidth, wh = wk.offsetHeight;
        const ox = (W / 2 - (wk.offsetLeft + ww / 2)) * (1 - grow);
        const oy = (H / 2 - (wk.offsetTop + wh / 2)) * (1 - grow);
        const cw = mix(pw, ww, grow), ch = mix(ph, wh, grow);
        const k = Math.min(cw / ww, ch / wh);
        const base = `translate3d(${ox}px, ${oy}px, 0)`;
        if (morph === "container") {
          wk.style.clipPath = `circle(${mix(6, 75, reveal)}% at 50% 50%)`;
          wk.style.transform = `${base} scale(${mix(k, 1, reveal)})`;
        } else if (morph === "route") {
          wk.style.clipPath = `inset(0 ${r * 100}% 0 0 round 18px)`;
          wk.style.transform = `${base} scale(${k})`;
        } else if (morph === "unfold") {
          wk.style.clipPath = `inset(0 0 ${r * 100}% 0 round 18px)`;
          wk.style.transform = `${base} perspective(1200px) rotateX(${r * -20}deg) scale(${k})`;
        } else {
          wk.style.clipPath = "none";
          wk.style.transform = `${base} perspective(1200px) rotateY(${r * -60}deg) scale(${mix(k, 1, reveal)})`;
        }
      } else {
        wk.style.clipPath = "none";
        wk.style.transform = "none";
      }

      const cap = smooth(span(p, 0.4, 0.46));
      show(cp, cap);
      cp.style.transform = `translate3d(0, ${mix(14, 0, cap)}px, 0)`;
    },
    !reduced,
  );

  useEffect(() => {
    if (!reduced) return;
    for (const el of [intro.current, block.current, shell.current, work.current, caption.current]) {
      if (!el) continue;
      for (const prop of ["opacity", "visibility", "transform", "clip-path"]) el.style.removeProperty(prop);
    }
  }, [reduced]);

  const Heading = primary ? "h1" : "h2";

  return (
    <section
      ref={section}
      id={id}
      className={styles.chapter}
      data-reverse={reverse}
      data-morph={morph}
      data-primary={primary}
      style={{ "--accent": accent } as CSSProperties}
    >
      <div ref={stage} className={styles.stage}>
        <div ref={intro} className={styles.intro}>
          <div className={styles.introCopy}>
            <p className={styles.eyebrow}>
              <span />
              {eyebrow}
            </p>
            <Heading className={styles.headline}>
              {line1} <span>{line2}</span>
            </Heading>
            <p className={styles.lede}>{text}</p>
            <div className={styles.actions}>
              {actions.map((a, i) =>
                a.external ? (
                  <a key={a.href} href={a.href} className={i === 0 ? styles.primary : styles.secondary}>
                    <Phone size={16} aria-hidden="true" />
                    {a.label}
                  </a>
                ) : (
                  <Link key={a.href} href={a.href} className={i === 0 ? styles.primary : styles.secondary}>
                    {a.label}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                ),
              )}
              <button
                type="button"
                className={actions.length > 1 ? styles.ghost : styles.secondary}
                onClick={() => {
                  const el = section.current;
                  if (!el) return;
                  if (reduced) work.current?.scrollIntoView({ block: "center" });
                  else scrollToProgress(el, DEMO_START + 0.02);
                }}
              >
                {watch}
                <ArrowDown size={16} aria-hidden="true" />
              </button>
            </div>
            {extra}
          </div>
        </div>

        <div ref={anchor} className={styles.anchor}>
          <div ref={block} className={styles.anchorInner}>
            <div className={styles.blockScale}>
              <Block3D icon={icon} size={200} accent={accent} shape={shape} companion delay={id.length} />
            </div>
            <div className={styles.blockLabel}>
              <span className={styles.blockDot} />
              <span>
                <strong>{blockLabel}</strong>
                <small>{blockDetail}</small>
              </span>
            </div>
          </div>
        </div>

        <div ref={caption} className={styles.caption} aria-hidden="true">
          <div key={captionIndex} className={styles.captionInner}>
            <p className={styles.captionTitle}>{captions[captionIndex][0]}</p>
            <p className={styles.captionBody}>{captions[captionIndex][1]}</p>
          </div>
        </div>

        <div ref={work} className={styles.work} role="img" aria-label={`${eyebrow}. ${illustration}. ${captions.map((c) => c.join(": ")).join(". ")}`}>
          <div className={styles.workInner} aria-hidden="true">
            {demo(step)}
          </div>
        </div>

        <div ref={shell} className={styles.shell} aria-hidden="true">
          <div ref={shellBody} className={styles.shellBody}>
            {panel(active)}
          </div>
          {morph === "container" ? (
            <>
              <div className={`${styles.door} ${styles.doorLeft}`} />
              <div className={`${styles.door} ${styles.doorRight}`} />
            </>
          ) : null}
        </div>

        <div className={styles.progress} aria-hidden="true">
          <div ref={bar} />
        </div>
      </div>
    </section>
  );
}
