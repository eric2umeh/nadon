import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const products = await prisma.product.findMany({ where: { active: true }, select: { slug: true } });
  const containers = await prisma.container.findMany({
    where: { published: true },
    select: { code: true },
  });
  const pages = ["", "/goods", "/containers", "/request", "/track", "/contact", "/wish"];
  const locales = ["en", "fr"];
  const urls: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const page of pages) {
      urls.push({ url: `${base}/${locale}${page}`, changeFrequency: "weekly", priority: page === "" ? 1 : 0.8 });
    }
    for (const p of products) {
      urls.push({ url: `${base}/${locale}/goods/${p.slug}`, changeFrequency: "weekly", priority: 0.7 });
    }
    for (const c of containers) {
      urls.push({ url: `${base}/${locale}/containers/${c.code}`, changeFrequency: "daily", priority: 0.8 });
    }
  }
  return urls;
}
