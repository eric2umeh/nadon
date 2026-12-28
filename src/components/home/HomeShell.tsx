"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./home.module.css";

export function HomeShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const header = document.querySelector<HTMLElement>("[data-home-header]");
    const measure = () => {
      if (header) root.style.setProperty("--header", `${header.offsetHeight}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (header) ro.observe(header);

    const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-reveal", "in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    root.setAttribute("data-motion", "on");
    items.forEach((i) => io.observe(i));
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={styles.page}>
      {children}
    </div>
  );
}
