import { Bike, Boxes, Bus, Gamepad2, House, Laptop, Music, Wrench, Zap, type LucideIcon } from "lucide-react";

export const CATEGORY_STYLE: Record<string, { icon: LucideIcon; accent: string }> = {
  bicycles: { icon: Bike, accent: "#2b6cff" },
  vehicles: { icon: Bus, accent: "#ffc43d" },
  games: { icon: Gamepad2, accent: "#6d5ef6" },
  music: { icon: Music, accent: "#38bdf8" },
  computers: { icon: Laptop, accent: "#818cf8" },
  machines: { icon: Wrench, accent: "#f59e0b" },
  power: { icon: Zap, accent: "#facc15" },
  home: { icon: House, accent: "#a78bfa" },
};

export const categoryStyle = (slug: string) => CATEGORY_STYLE[slug] ?? { icon: Boxes, accent: "#2b6cff" };
