"use client";

import { useEffect, useRef, useState } from "react";
import { youtubeId } from "@/lib/format";
import styles from "./home.module.css";

export function LazyVideo({ url, caption }: { url: string; caption: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const yt = youtubeId(url);
  const local = url.startsWith("/media/videos/");
  const poster = local ? url.replace(/\.mp4$/, ".jpg") : undefined;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure className={styles.videoCard} data-reveal="">
      <div ref={ref} className={styles.videoFrame} data-portrait={local}>
        {yt ? (
          near ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0`}
              title={caption || "Video"}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : null
        ) : (
          <video
            src={near ? url : undefined}
            poster={near ? poster : undefined}
            width={local ? 360 : 640}
            height={local ? 640 : 360}
            controls
            playsInline
            preload="none"
            aria-label={caption || "Video"}
          />
        )}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
