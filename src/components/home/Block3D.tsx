import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import styles from "./home.module.css";

export type BlockShape = "prism" | "cube" | "container" | "ship" | "clipboard" | "phone";

const SHAPES: Record<BlockShape, [number, number, number]> = {
  prism: [0.66, 1.12, 0.6],
  cube: [0.86, 0.86, 0.86],
  container: [1.35, 0.62, 0.62],
  ship: [1.3, 0.5, 0.62],
  clipboard: [0.82, 1.08, 0.22],
  phone: [0.6, 1.12, 0.2],
};

function Prism({
  w,
  h,
  d,
  className,
  children,
}: {
  w: number;
  h: number;
  d: number;
  className: string;
  children?: ReactNode;
}) {
  const face = (key: string, fw: number, fh: number, transform: string, content?: ReactNode) => (
    <div
      key={key}
      className={`${styles.face} ${styles[key] ?? ""}`}
      style={{ width: fw, height: fh, left: (w - fw) / 2, top: (h - fh) / 2, transform }}
    >
      {content}
    </div>
  );
  return (
    <div className={className} style={{ width: w, height: h }}>
      {face("front", w, h, `translateZ(${d / 2}px)`, children)}
      {face("back", w, h, `rotateY(180deg) translateZ(${d / 2}px)`)}
      {face("right", d, h, `rotateY(90deg) translateZ(${w / 2}px)`)}
      {face("left", d, h, `rotateY(-90deg) translateZ(${w / 2}px)`)}
      {face("top", w, d, `rotateX(90deg) translateZ(${h / 2}px)`)}
      {face("bottom", w, d, `rotateX(-90deg) translateZ(${h / 2}px)`)}
    </div>
  );
}

export function Block3D({
  icon: Icon,
  size = 160,
  accent = "#2b6cff",
  shape = "prism",
  companion = false,
  delay = 0,
  label,
  detail,
  mark,
}: {
  icon?: LucideIcon;
  size?: number;
  accent?: string;
  shape?: BlockShape;
  companion?: boolean;
  delay?: number;
  label?: string;
  detail?: string;
  mark?: ReactNode;
}) {
  const [sw, sh, sd] = SHAPES[shape];
  const w = size * sw;
  const h = size * sh;
  const d = size * sd;
  const boxW = Math.max(w, size * 0.9) * 1.15;
  const boxH = Math.max(h, d) * 1.25 + size * 0.12;
  const iconSize = Math.min(w, h) * 0.46;
  const cube = size * 0.28;

  return (
    <div
      className={styles.block}
      data-shape={shape}
      style={{ "--accent": accent, "--delay": `${-delay}s` } as CSSProperties}
    >
      <div className={styles.blockScene} style={{ width: boxW, height: boxH }} aria-hidden="true">
        <div className={styles.blockGlow} />
        <div className={styles.blockShadow} />
        <div className={styles.blockFloat}>
          <Prism w={w} h={h} d={d} className={styles.prism}>
            {mark ?? (Icon ? <Icon style={{ width: iconSize, height: iconSize }} strokeWidth={1.5} /> : null)}
          </Prism>
          {shape === "ship" ? (
            <div className={styles.deck} style={{ transform: `translate3d(${-w * 0.08}px, ${-h * 0.72}px, 0)` }}>
              <Prism w={w * 0.22} h={h * 0.45} d={d * 0.6} className={styles.cargo} />
              <Prism w={w * 0.22} h={h * 0.45} d={d * 0.6} className={styles.cargoAlt} />
              <Prism w={w * 0.16} h={h * 0.8} d={d * 0.6} className={styles.cabin} />
            </div>
          ) : null}
          {companion ? (
            <div
              className={styles.companion}
              style={{ left: boxW * 0.02, top: boxH * 0.55 }}
            >
              <Prism w={cube} h={cube} d={cube} className={styles.cube} />
            </div>
          ) : null}
        </div>
      </div>
      {label ? (
        <div className={styles.blockLabel}>
          <span className={styles.blockDot} />
          <span>
            <strong>{label}</strong>
            {detail ? <small>{detail}</small> : null}
          </span>
        </div>
      ) : null}
    </div>
  );
}
