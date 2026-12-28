"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { localePath } from "@/lib/i18n";
import { Block3D } from "./Block3D";
import { categoryStyle } from "./icons";
import { mix, smooth, span, usePinnedProgress, useReducedMotion } from "./scroll";
import { fill, type HomeCategory, type HomeCopy } from "./types";
import styles from "./home.module.css";

const SPOTS = [
  { x: 10, y: 30, size: 84 },
  { x: 30, y: 20, size: 60 },
  { x: 70, y: 20, size: 70 },
  { x: 90, y: 30, size: 66 },
  { x: 10, y: 74, size: 62 },
  { x: 30, y: 80, size: 76 },
  { x: 70, y: 80, size: 58 },
  { x: 90, y: 74, size: 74 },
];
const CTA = new Set([0, 2, 5]);

export function CategoryLandscape({
  locale,
  copy,
  categories,
}: {
  locale: string;
  copy: HomeCopy["landscape"];
  categories: HomeCategory[];
}) {
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const nodes = categories.slice(0, SPOTS.length);

  usePinnedProgress(
    section,
    (p) => {
      const el = section.current;
      if (!el) return;
      const pinned = window.innerWidth >= 1024;
      el.querySelectorAll<HTMLElement>("[data-node]").forEach((n, i) => {
        if (!pinned) {
          n.style.removeProperty("opacity");
          n.style.removeProperty("transform");
          return;
        }
        const t = smooth(span(p, 0.02 + i * 0.06, 0.2 + i * 0.06));
        n.style.opacity = t.toFixed(3);
        n.style.transform = `translate3d(0, ${mix(60, 0, t) - p * 6}px, 0) scale(${mix(0.7, 1, t)})`;
      });
      el.style.setProperty("--lines", pinned ? smooth(span(p, 0.05, 0.6)).toFixed(3) : "1");
    },
    !reduced,
  );

  useEffect(() => {
    if (!reduced) return;
    section.current?.querySelectorAll<HTMLElement>("[data-node]").forEach((n) => {
      n.style.removeProperty("opacity");
      n.style.removeProperty("transform");
    });
    section.current?.style.removeProperty("--lines");
  }, [reduced]);

  if (!nodes.length) return null;

  return (
    <section ref={section} className={styles.landscape}>
      <div className={styles.landscapeStage}>
        <header className={styles.landscapeHead}>
          <div>
            <p className={styles.eyebrow}>
              <span />
              {copy.eyebrow}
            </p>
            <h2 className={styles.sectionTitle}>
              {copy.line1} <span>{copy.line2}</span>
            </h2>
          </div>
          <p className={styles.sectionText}>{copy.text}</p>
        </header>

        <div className={styles.field}>
          <svg className={styles.links} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {nodes.map((c, i) => (
              <line
                key={c.slug}
                x1="50"
                y1="50"
                x2={SPOTS[i].x}
                y2={SPOTS[i].y}
                stroke={categoryStyle(c.slug).accent}
                pathLength={1}
              />
            ))}
          </svg>
          <div className={styles.hub}>
            <Block3D
              size={130}
              shape="cube"
              accent="#2b6cff"
              label={copy.center}
              detail={copy.centerDetail}
              // eslint-disable-next-line @next/next/no-img-element
              mark={<img src="/logo-mark-light.svg" alt="" width={56} height={56} loading="lazy" />}
            />
          </div>
          {nodes.map((c, i) => {
            const spot = SPOTS[i];
            const { icon, accent } = categoryStyle(c.slug);
            const href = localePath(locale, `/goods?cat=${c.slug}`);
            return (
              <div
                key={c.slug}
                className={styles.node}
                style={{ "--x": `${spot.x}%`, "--y": `${spot.y}%`, "--accent": accent } as CSSProperties}
              >
                <div className={styles.nodeInner} data-node>
                  <Link href={href} className={styles.nodeLink}>
                    <span className={styles.nodeBlock}>
                      <Block3D icon={icon} size={spot.size} accent={accent} shape={i % 2 ? "cube" : "prism"} delay={i * 0.8} />
                    </span>
                    <span className={styles.nodeCard}>
                      <strong>{c.name}</strong>
                      <em>{fill(copy.count, { n: c.count })}</em>
                      <small>{c.examples.join(" · ")}</small>
                    </span>
                  </Link>
                  {CTA.has(i) ? (
                    <Link href={href} className={styles.nodeCta}>
                      {copy.cta}
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
