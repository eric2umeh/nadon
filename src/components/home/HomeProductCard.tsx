import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { localePath } from "@/lib/i18n";
import type { HomeCopy, HomeProduct } from "./types";
import styles from "./home.module.css";

export function HomeProductCard({
  product,
  locale,
  copy,
  badge,
}: {
  product: HomeProduct;
  locale: string;
  copy: HomeCopy["card"];
  badge?: string;
}) {
  return (
    <Link href={localePath(locale, `/goods/${product.slug}`)} className={styles.product} data-reveal="">
      <span className={styles.productImage}>
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
        ) : null}
        {badge ? <span className={styles.productBadge}>{badge}</span> : null}
      </span>
      <span className={styles.productBody}>
        <strong>{product.name}</strong>
        <span className={styles.productPrice}>{product.price}</span>
        <small>
          {copy.lot} · {copy.qty} {product.qty}
        </small>
        <span className={styles.productLink}>
          {copy.view}
          <ArrowUpRight size={14} aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
