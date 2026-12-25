import Link from "next/link";
import { localePath, localize } from "@/lib/i18n";
import { money } from "@/lib/format";

type Product = {
  slug: string;
  nameEn: string;
  nameFr: string;
  summaryEn: string;
  summaryFr: string;
  imageUrl: string;
  lotPrice: number;
  typicalQty: number;
  regularBuyers: boolean;
  currency: string;
};

export function ProductCard({
  product,
  locale,
  lotLabel,
  qtyLabel,
  regularLabel,
}: {
  product: Product;
  locale: string;
  lotLabel: string;
  qtyLabel: string;
  regularLabel: string;
}) {
  return (
    <Link
      href={localePath(locale, `/goods/${product.slug}`)}
      className="group overflow-hidden rounded-2xl border border-line bg-cream market-shadow"
    >
      <div className="relative aspect-square overflow-hidden bg-paper">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={localize(locale, product.nameEn, product.nameFr)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-paper" />
        )}
        {product.regularBuyers ? (
          <span className="absolute left-3 top-3 rounded-md bg-gold px-2 py-1 text-[11px] font-bold text-ink">
            {regularLabel}
          </span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-1 text-sm font-semibold text-ink">
          {localize(locale, product.nameEn, product.nameFr)}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs text-muted">
          {localize(locale, product.summaryEn, product.summaryFr)}
        </p>
        <p className="mt-3 text-base font-black text-navy">{money(product.lotPrice, product.currency, locale)}</p>
        <p className="text-xs text-muted">
          {lotLabel} · {qtyLabel} {product.typicalQty}
        </p>
        <span className="mt-3 inline-flex w-full justify-center rounded-full bg-gold py-2 text-xs font-bold text-ink">
          {locale === "fr" ? "Demander" : "Request lot"}
        </span>
      </div>
    </Link>
  );
}
