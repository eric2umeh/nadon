import type { Messages } from "@/lib/i18n";

export type HomeCopy = Messages["home"];

export type HomeProduct = {
  slug: string;
  name: string;
  image: string;
  price: string;
  qty: number;
  unit: string;
  category: string;
  regular: boolean;
};

export type HomeCategory = {
  slug: string;
  name: string;
  count: number;
  examples: string[];
};

export type HomeContainer = {
  code: string;
  title: string;
  status: string;
  origin: string;
  destination: string;
  eta: string;
  cover: string;
  items: { name: string; qty: number; image: string }[];
};

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
