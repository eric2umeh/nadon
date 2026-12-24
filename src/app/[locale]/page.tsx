import Link from "next/link";
import {
  Bike,
  Boxes,
  Bus,
  ChevronRight,
  Gamepad2,
  House,
  Laptop,
  Music,
  Phone,
  Scissors,
  Ship,
  Zap,
} from "lucide-react";
import { CallOffice } from "@/components/CallOffice";
import { MediaEmbed } from "@/components/MediaEmbed";
import { ProductCard } from "@/components/ProductCard";
import { getMessages, localePath, localize, t } from "@/lib/i18n";
import { formatDate, money } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

const catStyle: Record<string, { bg: string; Icon: typeof Bike }> = {
  bicycles: { bg: "bg-blue-50", Icon: Bike },
  vehicles: { bg: "bg-amber-50", Icon: Bus },
  games: { bg: "bg-emerald-50", Icon: Gamepad2 },
  music: { bg: "bg-violet-50", Icon: Music },
  computers: { bg: "bg-sky-50", Icon: Laptop },
  machines: { bg: "bg-orange-50", Icon: Scissors },
  power: { bg: "bg-yellow-50", Icon: Zap },
  home: { bg: "bg-rose-50", Icon: House },
};

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const settings = await getSettings();

  const [products, categories, containers, media, productCount] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.category.findMany({
      where: { products: { some: { active: true } } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.container.findMany({
      where: { published: true, status: { not: "CLOSED" } },
      include: { items: true },
      orderBy: { arrivalDate: "asc" },
      take: 2,
    }),
    prisma.media.findMany({ where: { page: "HOME" }, orderBy: { sortOrder: "asc" } }),
    prisma.product.count({ where: { active: true } }),
  ]);

  const featured = products.filter((p) => p.featured);
  const heroMain = featured[0] ?? products[0];
  const heroSide = featured[1] ?? products[1];
  const deals = products.slice(0, 10);
  const regular = products.filter((p) => p.regularBuyers).slice(0, 8);
  const videos = media.filter((m) => m.kind === "VIDEO");
  const photos = media.filter((m) => m.kind === "IMAGE");

  return (
    <div className="pb-8">
      <section className="mx-auto max-w-7xl px-4 pt-6 md:px-8">
        <div className="grid gap-6 rounded-3xl bg-cream p-5 market-shadow lg:grid-cols-[1.1fr_1.2fr_0.9fr] lg:p-8">
          <div className="flex flex-col justify-center">
            <h1 className="text-3xl leading-tight text-ink md:text-4xl">
              {t(messages, "hero.title")}
            </h1>
            <p className="mt-4 text-sm text-muted md:text-base">{t(messages, "hero.text")}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-gold px-4 py-3">
                <p className="text-2xl font-black">{productCount}+</p>
                <p className="text-xs font-medium">{t(messages, "shop.statProducts")}</p>
              </div>
              <div className="rounded-2xl bg-accent px-4 py-3 text-cream">
                <p className="text-2xl font-black">10–20</p>
                <p className="text-xs font-medium">{t(messages, "shop.statBoxes")}</p>
              </div>
              <div className="rounded-2xl bg-gold-2 px-4 py-3">
                <p className="text-2xl font-black">3–4</p>
                <p className="text-xs font-medium">{t(messages, "shop.statTrips")}</p>
              </div>
              <div className="rounded-2xl bg-gold px-4 py-3">
                <p className="text-2xl font-black">2+</p>
                <p className="text-xs font-medium">{t(messages, "shop.statCountries")}</p>
              </div>
            </div>
          </div>

          {heroMain ? (
            <div className="relative overflow-hidden rounded-3xl bg-paper p-5">
              <p className="text-lg font-black">{localize(locale, heroMain.nameEn, heroMain.nameFr)}</p>
              <p className="mt-1 text-sm text-muted">{localize(locale, heroMain.summaryEn, heroMain.summaryFr)}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroMain.imageUrl}
                alt=""
                className="mx-auto mt-4 h-56 w-full object-contain"
              />
              <div className="mt-4 flex items-center justify-between">
                <p className="font-black text-navy">{money(heroMain.lotPrice, heroMain.currency, locale)}</p>
                <Link
                  href={localePath(locale, `/request?product=${heroMain.slug}`)}
                  className="rounded-full bg-accent px-4 py-2 text-sm font-bold text-cream"
                >
                  {t(messages, "hero.ctaRequest")}
                </Link>
              </div>
            </div>
          ) : null}

          {heroSide ? (
            <div className="flex flex-col justify-between rounded-3xl border border-line bg-paper p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-navy">{t(messages, "hero.next")}</p>
                <p className="mt-2 text-lg font-black">{localize(locale, heroSide.nameEn, heroSide.nameFr)}</p>
                <p className="mt-1 text-sm text-muted">{localize(locale, heroSide.summaryEn, heroSide.summaryFr)}</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroSide.imageUrl} alt="" className="mx-auto my-4 h-36 object-contain" />
              <div>
                <p className="font-black">{money(heroSide.lotPrice, heroSide.currency, locale)}</p>
                <Link
                  href={localePath(locale, `/goods/${heroSide.slug}`)}
                  className="mt-3 inline-flex rounded-full bg-navy px-4 py-2 text-sm font-bold text-cream"
                >
                  {t(messages, "product.request")}
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black md:text-2xl">
            {t(messages, "shop.categories")} <span className="text-navy">.</span>
          </h2>
          <Link href={localePath(locale, "/goods")} className="text-sm font-semibold text-navy">
            {t(messages, "shop.viewAll")}
          </Link>
        </div>
        <div className="mt-6 flex gap-6 overflow-x-auto pb-2">
          {categories.map((c) => {
            const style = catStyle[c.slug] ?? { bg: "bg-paper", Icon: Boxes };
            const Icon = style.Icon;
            return (
              <Link
                key={c.id}
                href={localePath(locale, `/goods?cat=${c.slug}`)}
                className="flex w-24 shrink-0 flex-col items-center gap-2"
              >
                <span className={`grid h-20 w-20 place-items-center rounded-full ${style.bg}`}>
                  <Icon className="h-8 w-8 text-ink" />
                </span>
                <span className="text-center text-xs font-semibold">
                  {locale === "fr" ? c.nameFr : c.nameEn}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black md:text-2xl">
            {t(messages, "shop.deals")} <span className="text-navy">.</span>
          </h2>
          <Link href={localePath(locale, "/goods")} className="text-sm font-semibold text-navy">
            {t(messages, "shop.viewAll")}
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {deals.map((product) => (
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
      </section>

      {regular.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
          <h2 className="text-xl font-black md:text-2xl">
            {t(messages, "shop.regular")} <span className="text-navy">.</span>
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {regular.map((product) => (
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
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
        <h2 className="text-xl font-black md:text-2xl">
          {t(messages, "shop.coming")} <span className="text-navy">.</span>
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {containers.map((box) => {
            const total = box.items.reduce((s, i) => s + i.quantity, 0);
            const reserved = box.items.reduce((s, i) => s + i.reservedQty, 0);
            const pct = total ? Math.round((reserved / total) * 100) : 0;
            return (
              <Link
                key={box.id}
                href={localePath(locale, `/containers/${box.code}`)}
                className="flex overflow-hidden rounded-2xl border border-line bg-cream market-shadow"
              >
                <div className="relative w-36 shrink-0 bg-paper sm:w-48">
                  {box.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={box.coverImage} alt="" className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex-1 p-4">
                  <span className="rounded bg-gold px-2 py-0.5 text-[11px] font-bold">
                    {t(messages, `status.${box.status}`)}
                  </span>
                  <p className="mt-2 font-black">{localize(locale, box.titleEn, box.titleFr)}</p>
                  <p className="text-sm text-muted">
                    {t(messages, "containers.eta")} {formatDate(box.arrivalDate, locale)}
                  </p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper">
                    <div className="h-full bg-navy" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 flex items-center text-xs font-semibold text-navy">
                    {t(messages, "containers.view")} <ChevronRight className="h-3 w-3" />
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
        <h2 className="text-xl font-black md:text-2xl">{t(messages, "how.title")}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="rounded-2xl border border-line bg-cream p-5 market-shadow">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-sm font-black text-cream">
                {n}
              </span>
              <h3 className="mt-3 font-bold">{t(messages, `how.s${n}t`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(messages, `how.s${n}d`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
        <h2 className="text-xl font-black md:text-2xl">{t(messages, "gallery.title")}</h2>
        <p className="mt-1 text-sm text-muted">{t(messages, "gallery.text")}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {videos.map((v) => (
            <MediaEmbed key={v.id} url={v.url} caption={localize(locale, v.captionEn, v.captionFr)} />
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {photos.map((p) => (
            <figure key={p.id} className="overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.url}
                alt={localize(locale, p.captionEn, p.captionFr)}
                className="h-36 w-full object-cover md:h-44"
              />
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-7xl overflow-hidden rounded-3xl bg-[#111827] px-6 py-10 text-cream md:flex md:items-center md:justify-between md:px-10">
        <div className="max-w-xl">
          <div className="mb-3 flex gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1"><Ship className="h-3.5 w-3.5" /> Japan</span>
            <span className="inline-flex items-center gap-1"><Boxes className="h-3.5 w-3.5" /> Alaba</span>
            <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {t(messages, "hero.ctaCall")}</span>
          </div>
          <h2 className="text-2xl font-black md:text-3xl">{t(messages, "shop.newsletter")}</h2>
          <p className="mt-2 text-sm text-cream/70">{t(messages, "shop.newsletterText")}</p>
        </div>
        <Link
          href={localePath(locale, "/request")}
          className="mt-6 inline-flex rounded-full bg-gold px-6 py-3 font-black text-ink md:mt-0"
        >
          {t(messages, "nav.request")}
        </Link>
      </section>

      <div className="mx-auto mt-10 max-w-7xl px-4 md:px-8">
        <CallOffice
          phone={settings.officePhone}
          whatsapp={settings.officeWhatsapp}
          callLabel={t(messages, "hero.ctaCall")}
        />
      </div>
    </div>
  );
}
