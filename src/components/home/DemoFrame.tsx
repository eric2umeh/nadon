"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./demo.module.css";

export function DemoCursor({ target, click = false }: { target: string | null; click?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = ref.current;
    const host = cursor?.parentElement;
    if (!cursor || !host) return;
    const place = () => {
      const el = target
        ? Array.from(host.querySelectorAll<HTMLElement>(`[data-cursor="${target}"]`)).find(
            (n) => n.offsetParent !== null,
          )
        : undefined;
      if (!el) {
        cursor.style.opacity = "0";
        return;
      }
      let x = 0;
      let y = 0;
      let node: HTMLElement | null = el;
      while (node && node !== host) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      cursor.style.transform = `translate3d(${x + el.offsetWidth * 0.6}px, ${y + el.offsetHeight * 0.55}px, 0)`;
      cursor.style.opacity = "1";
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(host);
    return () => ro.disconnect();
  }, [target]);

  return (
    <div ref={ref} className={styles.cursor}>
      {click ? <span key={target} className={styles.ripple} /> : null}
      <svg width="22" height="24" viewBox="0 0 22 24">
        <path d="M2 2l17 11-7.5 1.6L8 22z" fill="#fff" stroke="#04070f" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function DemoFrame({
  path,
  tag,
  cursor,
  click,
  children,
}: {
  path: string;
  tag: string;
  cursor: string | null;
  click?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={styles.frame}>
      <div className={styles.bar}>
        <span className={styles.dots}>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.url}>nadon{path}</span>
        <span className={styles.tag}>{tag}</span>
      </div>
      <div className={styles.nav}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-mark-light.svg" alt="" width={18} height={18} loading="lazy" />
        <b>Nadon</b>
      </div>
      <div className={styles.body}>{children}</div>
      <DemoCursor target={cursor} click={click} />
    </div>
  );
}

export function Thumb({ src, className = "" }: { src: string; className?: string }) {
  if (!src) return <span className={`${styles.thumb} ${className}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" decoding="async" className={`${styles.thumb} ${className}`} />;
}
