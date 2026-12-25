import Link from "next/link";
import { notFound } from "next/navigation";
import { CallOffice } from "@/components/CallOffice";
import { MediaEmbed } from "@/components/MediaEmbed";
import { formatDate, money } from "@/lib/format";
import { getMessages, localePath, localize, t } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const messages = getMessages(locale);
  const settings = await getSettings();
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      containerItems: {
        include: { container: true },
        where: { container: { published: true } },
      },
    },
  });
  if (!product || !product.active) notFound();

  const gallery: string[] = JSON.parse(product.gallery || "[]");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <p className="text-sm text-muted">
        <Link href={localePath(locale, "/goods")}>{t(messages, "nav.goods")}</Link>
        {" / "}
        {localize(locale, product.category.nameEn, product.category.nameFr)}
      </p>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-3xl bg-navy">
            {product.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.imageUrl}
                alt={localize(locale, product.nameEn, product.nameFr)}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : null}
          </div>
          {gallery.length > 0 ? (
            <div className="mt-3 grid grid-cols-3 gap-3">
              {gallery.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" className="h-24 w-full rounded-2xl object-cover" />
              ))}
            </div>
          ) : null}
          {product.videoUrl ? (
            <div className="mt-4">
              <MediaEmbed url={product.videoUrl} />
            </div>
          ) : null}
        </div>
        <div>
          {product.regularBuyers ? (
            <p className="inline-block rounded-full bg-gold px-3 py-1 text-xs font-semibold text-navy">
              {t(messages, "featured.regular")}
            </p>
          ) : null}
          <h1 className="font-display mt-3 text-4xl text-ink">
            {localize(locale, product.nameEn, product.nameFr)}
          </h1>
          <p className="mt-4 text-lg text-muted">
            {localize(locale, product.descriptionEn, product.descriptionFr)}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 rounded-3xl border border-line bg-navy-2 p-5">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">{t(messages, "featured.lot")}</p>
              <p className="font-display text-2xl text-ink">{money(product.lotPrice, product.currency, locale)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">{t(messages, "featured.qty")}</p>
              <p className="font-display text-2xl text-ink">
                {product.typicalQty} {localize(locale, product.unitEn, product.unitFr)}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted">{t(messages, "product.note")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={localePath(locale, `/request?product=${product.slug}`)}
              className="rounded-full bg-navy px-6 py-3 font-semibold text-cream"
            >
              {t(messages, "product.request")}
            </Link>
            <CallOffice
              compact
              phone={settings.officePhone}
              whatsapp={settings.officeWhatsapp}
              callLabel={t(messages, "product.call")}
            />
          </div>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="font-display text-2xl text-ink">{t(messages, "product.inContainers")}</h2>
        {product.containerItems.length === 0 ? (
          <p className="mt-3 text-muted">{t(messages, "product.none")}</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {product.containerItems.map((item) => (
              <Link
                key={item.id}
                href={localePath(locale, `/containers/${item.container.code}`)}
                className="rounded-2xl border border-line bg-navy-2 p-5"
              >
                <p className="text-xs uppercase text-muted">{item.container.code}</p>
                <p className="font-display text-xl text-ink">
                  {localize(locale, item.container.titleEn, item.container.titleFr)}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {t(messages, `status.${item.container.status}`)} · {item.quantity} pcs ·{" "}
                  {t(messages, "containers.eta")} {formatDate(item.container.arrivalDate, locale)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
