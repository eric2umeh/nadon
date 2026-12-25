import { prisma } from "@/lib/prisma";
import { getMessages, localePath, t } from "@/lib/i18n";
import { ProductCard } from "@/components/ProductCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function GoodsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { locale } = await params;
  const { q, cat } = await searchParams;
  const messages = getMessages(locale);
  const categories = await prisma.category.findMany({
    where: { products: { some: { active: true } } },
    orderBy: { sortOrder: "asc" },
  });

  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(cat ? { category: { slug: cat } } : {}),
      ...(q
        ? {
            OR: [
              { nameEn: { contains: q } },
              { nameFr: { contains: q } },
              { summaryEn: { contains: q } },
              { summaryFr: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <h1 className="text-3xl font-black text-ink">{t(messages, "goods.title")}</h1>
      <p className="mt-2 max-w-xl text-muted">{t(messages, "goods.text")}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href={localePath(locale, "/goods")}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${!cat ? "bg-navy text-cream" : "border border-line bg-cream"}`}
        >
          {t(messages, "goods.all")}
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={localePath(locale, `/goods?cat=${c.slug}`)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              cat === c.slug ? "bg-navy text-cream" : "border border-line bg-cream"
            }`}
          >
            {locale === "fr" ? c.nameFr : c.nameEn}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <p className="mt-10 text-muted">{t(messages, "goods.empty")}</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              lotLabel={t(messages, "featured.lot")}
              qtyLabel={t(messages, "featured.qty")}
              regularLabel={t(messages, "featured.regular")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
