"use client";

import { useEffect, useRef, useState } from "react";
import { Languages, MessageCircle } from "lucide-react";
import { OPEN_CHAT_EVENT } from "@/components/ChatWidget";
import { useReducedMotion } from "./scroll";
import type { HomeCopy } from "./types";
import styles from "./home.module.css";

export function ChatShowcase({ copy, illustration }: { copy: HomeCopy["chat"]; illustration: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const shown = reduced ? 3 : step;

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => setStep((v) => (v + 1) % 5), 1600);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [reduced]);

  return (
    <section className={styles.section}>
      <div className={styles.split}>
        <div data-reveal="">
          <p className={styles.eyebrow}>
            <span />
            {copy.eyebrow}
          </p>
          <h2 className={styles.sectionTitle}>
            {copy.line1} <span>{copy.line2}</span>
          </h2>
          <p className={styles.sectionText}>{copy.text}</p>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primary}
              onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
            >
              <MessageCircle size={16} aria-hidden="true" />
              {copy.open}
            </button>
          </div>
        </div>
        <div ref={ref} className={styles.chatCard} role="img" aria-label={`${copy.title}. ${illustration}. ${copy.original} → ${copy.translated}`}>
          <div aria-hidden="true">
            <div className={styles.chatHead}>
              <MessageCircle size={16} />
              {copy.title}
            </div>
            <div className={styles.chatBody}>
              <div className={styles.bubble}>
                <small>{copy.buyer}</small>
                <p lang="fr">{copy.original}</p>
                <div className={styles.translation} data-on={shown >= 1}>
                  <span>
                    <Languages size={12} />
                    {copy.translatedLabel}
                  </span>
                  <p lang="en">{copy.translated}</p>
                </div>
              </div>
              <div className={`${styles.bubble} ${styles.bubbleOffice}`} data-on={shown >= 2}>
                <small>{copy.office}</small>
                <p lang="en">{copy.reply}</p>
                <div className={styles.translation} data-on={shown >= 3}>
                  <span>
                    <Languages size={12} />
                    {copy.replyLabel}
                  </span>
                  <p lang="fr">{copy.replyTranslated}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
