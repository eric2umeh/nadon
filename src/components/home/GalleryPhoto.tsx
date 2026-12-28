"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./home.module.css";

export function GalleryPhoto({ url, caption }: { url: string; caption: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (!img) return;
    const fail = () => setBroken(true);
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
    return () => img.removeEventListener("error", fail);
  }, []);

  if (broken) return null;

  return (
    <figure className={styles.photo} data-reveal="">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src={url} alt={caption} loading="lazy" decoding="async" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
