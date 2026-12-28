import Link from "next/link";
import { ArrowRight, CalendarDays, MessageCircle, PackageSearch, Phone, Ship } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CategoryLandscape } from "@/components/home/CategoryLandscape";
import { ChatShowcase } from "@/components/home/ChatShowcase";
import { GalleryPhoto } from "@/components/home/GalleryPhoto";
import { HomeProductCard } from "@/components/home/HomeProductCard";
import { HomeShell } from "@/components/home/HomeShell";
import { HomeStory } from "@/components/home/HomeStory";
import { LazyVideo } from "@/components/home/LazyVideo";
import { RouteBackground } from "@/components/home/RouteBackground";
import { fill, type HomeCategory, type HomeContainer, type HomeProduct } from "@/components/home/types";
import styles from "@/components/home/home.module.css";
import { getMessages, localePath, localize, t } from "@/lib/i18n";
import { CONTAINER_STATUSES, ENQUIRY_STATUSES, formatDate, money, telHref, waHref } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

const ownPhoto = (url: string) => url.startsWith("/media/products/");

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const copy = messages.home;

  const [settings, products, categories, containers, media] = await Promise.all([
    getSettings(),
    prisma.product.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      include: { category: { select: { slug: true } } },
    }),
    prisma.category.findMany({
      where: { products: { some: { active: true } } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.container.findMany({
      where: { published: true, status: { not: "CLOSED" } },
      include: { items: { include: { product: true } } },
      orderBy: { arrivalDate: "asc" },
      take: 3,
    }),
    prisma.media.findMany({ where: { page: "HOME" }, orderBy: { sortOrder: "asc" } }),
  ]);

  const toProduct = (p: (typeof products)[number]): HomeProduct => ({
    slug: p.slug,
    name: localize(locale, p.nameEn, p.nameFr),
    image: p.imageUrl,
    price: money(p.lotPrice, p.currency, locale),
    qty: p.typicalQty,
    unit: localize(locale, p.unitEn, p.unitFr),
    category: p.category.slug,
    regular: p.regularBuyers,
  });
  const preferOwn = (list: HomeProduct[]) =>
    [...list].sort((a, b) => Number(ownPhoto(b.image)) - Number(ownPhoto(a.image)));

  const all = products.map(toProduct);
  const homeCategories: HomeCategory[] = categories.map((c) => {
    const inside = preferOwn(all.filter((p) => p.category === c.slug));
    return {
      slug: c.slug,
      name: localize(locale, c.nameEn, c.nameFr),
      count: inside.length,
      examples: inside.slice(0, 2).map((p) => p.name),
    };
  });

  // Demo catalog: the category with the most distinct Nadon photos.
  const demoCategory = [...homeCategories].sort((a, b) => {
    const score = (slug: string) =>
      new Set(all.filter((p) => p.category === slug && ownPhoto(p.image)).map((p) => p.image)).size;
    return score(b.slug) - score(a.slug);
  })[0];
  const inCategory = demoCategory ? preferOwn(all.filter((p) => p.category === demoCategory.slug)) : [];
  const distinct = inCategory.filter((p, i) => inCategory.findIndex((q) => q.image === p.image) === i);
  const catalog = [...distinct, ...inCategory.filter((p) => !distinct.includes(p))].slice(0, 4);

  // One product per category for the request demo.
  const seen = new Set<string>();
  const picks = preferOwn(all)
    .filter((p) => {
      if (seen.has(p.category) || seen.has(p.image)) return false;
      seen.add(p.category);
      seen.add(p.image);
      return true;
    })
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 4);

  const featuredRaw = products.filter((p) => p.featured).map(toProduct);
  const featured = preferOwn(featuredRaw.length ? featuredRaw : all).slice(0, 8);
  const regular = preferOwn(all.filter((p) => p.regular)).slice(0, 8);

  const boxes: HomeContainer[] = containers.map((b) => ({
    code: b.code,
    title: localize(locale, b.titleEn, b.titleFr),
    status: b.status,
    origin: b.origin.trim().toLowerCase() === "japan" ? copy.journey.japan : b.origin,
    destination: b.destination,
    eta: formatDate(b.arrivalDate, locale),
    cover: b.coverImage,
    items: b.items.map((i) => ({
      name: localize(locale, i.product.nameEn, i.product.nameFr),
      qty: i.quantity,
      image: i.product.imageUrl,
    })),
  }));
  const demoBox: HomeContainer = boxes[0]
    ? { ...boxes[0], items: [...boxes[0].items].sort((a, b) => Number(ownPhoto(b.image)) - Number(ownPhoto(a.image))).slice(0, 6) }
    : {
        code: "ND-JP-2026-03",
        title: copy.journey.sampleTitle,
        status: "AT_SEA",
        origin: copy.journey.japan,
        destination: copy.journey.lagos,
        eta: copy.journey.sampleEta,
        cover: "",
        items: picks.map((p) => ({ name: p.name, qty: p.qty, image: p.image })),
      };

  const videos = media.filter((m) => m.kind === "VIDEO");
  const photos = media.filter((m) => m.kind === "IMAGE");
  const phoneHref = telHref(settings.officePhone);

  return (
    <HomeShell>
      <RouteBackground labels={copy.background} />
      <div className={styles.content}>
        <HomeStory
          locale={locale}
          copy={{
            catalog: copy.catalog,
            journey: copy.journey,
            request: copy.request,
            track: copy.track,
            watch: copy.watch,
            callOffice: copy.callOffice,
            illustration: copy.illustration,
            demoTag: copy.demoTag,
          }}
          phone={settings.officePhone}
          productCount={products.length}
          categories={homeCategories}
          catalog={catalog}
          picks={picks}
          box={demoBox}
          containerStatuses={CONTAINER_STATUSES.slice(0, 6).map((s) => t(messages, `status.${s}`))}
          orderStatuses={ENQUIRY_STATUSES.slice(0, 7).map((s) => t(messages, `enquiryStatus.${s}`))}
        />

        <CategoryLandscape locale={locale} copy={copy.landscape} categories={homeCategories} />

        {featured.length ? (
          <section className={styles.section}>
            <header className={styles.sectionHead} data-reveal="">
              <div>
                <p className={styles.eyebrow}><span />{copy.featured.eyebrow}</p>
                <h2 className={styles.sectionTitle}>{copy.featured.line1} <span>{copy.featured.line2}</span></h2>
              </div>
              <Link href={localePath(locale, "/goods")} className={styles.secondary}>
                {copy.featured.all}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </header>
            <div className={styles.productGrid}>
              {featured.map((p) => (
                <HomeProductCard key={p.slug} product={p} locale={locale} copy={copy.card} />
              ))}
            </div>
          </section>
        ) : null}

        {regular.length ? (
          <section className={styles.section}>
            <header className={styles.sectionHead} data-reveal="">
              <div>
                <p className={styles.eyebrow}><span />{copy.regular.eyebrow}</p>
                <h2 className={styles.sectionTitle}>{copy.regular.line1} <span>{copy.regular.line2}</span></h2>
              </div>
            </header>
            <div className={styles.productGrid}>
              {regular.map((p) => (
                <HomeProductCard key={p.slug} product={p} locale={locale} copy={copy.card} badge={copy.regular.badge} />
              ))}
            </div>
          </section>
        ) : null}

        <section className={styles.section}>
          <header className={styles.sectionHead} data-reveal="">
            <div>
              <p className={styles.eyebrow}><span />{copy.containers.eyebrow}</p>
              <h2 className={styles.sectionTitle}>{copy.containers.line1} <span>{copy.containers.line2}</span></h2>
            </div>
            <Link href={localePath(locale, "/containers")} className={styles.secondary}>
              {copy.containers.all}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </header>
          {boxes.length ? (
            <div className={styles.boxGrid}>
              {boxes.map((b) => {
                const stage = Math.max(0, CONTAINER_STATUSES.indexOf(b.status as (typeof CONTAINER_STATUSES)[number]));
                const total = CONTAINER_STATUSES.length;
                return (
                  <Link key={b.code} href={localePath(locale, `/containers/${b.code}`)} className={styles.box} data-reveal="">
                    <span className={styles.boxCover}>
                      {b.cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.cover} alt="" loading="lazy" decoding="async" />
                      ) : (
                        <Ship size={40} aria-hidden="true" />
                      )}
                    </span>
                    <span className={styles.boxBody}>
                      <span className={styles.boxMeta}>
                        <span className={styles.pill}>{t(messages, `status.${b.status}`)}</span>
                        <span className={styles.mono}>{b.code}</span>
                      </span>
                      <strong>{b.title}</strong>
                      <span className={styles.boxLine}>
                        <CalendarDays size={14} aria-hidden="true" />
                        {copy.containers.eta}: {b.eta} · {fill(copy.containers.items, { n: b.items.length })}
                      </span>
                      <span className={styles.lifecycle} aria-hidden="true">
                        {CONTAINER_STATUSES.map((s, i) => (
                          <i key={s} data-on={i <= stage} />
                        ))}
                      </span>
                      <span className={styles.boxFoot}>
                        <small>{fill(copy.containers.progress, { n: stage + 1, total })}</small>
                        <span className={styles.productLink}>
                          {copy.containers.view}
                          <ArrowRight size={14} aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className={styles.empty}>
              <p>{copy.containers.empty}</p>
              <Link href={localePath(locale, "/request")} className={styles.primary}>{copy.final.request}</Link>
            </div>
          )}
        </section>

        <ChatShowcase copy={copy.chat} illustration={copy.illustration} />

        {videos.length || photos.length ? (
          <section className={styles.section}>
            <header className={styles.sectionHead} data-reveal="">
              <div>
                <p className={styles.eyebrow}><span />{copy.gallery.eyebrow}</p>
                <h2 className={styles.sectionTitle}>{copy.gallery.line1} <span>{copy.gallery.line2}</span></h2>
              </div>
              <p className={styles.sectionText}>{copy.gallery.text}</p>
            </header>
            <div className={styles.gallery}>
              {videos.length ? (
                <div className={styles.videos}>
                  {videos.map((v) => (
                    <LazyVideo key={v.id} url={v.url} caption={localize(locale, v.captionEn, v.captionFr)} />
                  ))}
                </div>
              ) : null}
              {photos.length ? (
                <div className={styles.photos}>
                  {photos.map((p) => (
                    <GalleryPhoto key={p.id} url={p.url} caption={localize(locale, p.captionEn, p.captionFr)} />
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        <section className={styles.section}>
          <div className={styles.wish} data-reveal="">
            <span className={styles.wishIcon} aria-hidden="true">
              <PackageSearch size={30} />
            </span>
            <div className={styles.wishCopy}>
              <p className={styles.eyebrow}><span />{copy.wish.eyebrow}</p>
              <h2 className={styles.sectionTitle}>{copy.wish.line1} <span>{copy.wish.line2}</span></h2>
              <p className={styles.sectionText}>{copy.wish.text}</p>
            </div>
            <Link href={localePath(locale, "/wish")} className={styles.primary}>
              {copy.wish.cta}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.final} data-reveal="">
            <Logo light />
            <p className={styles.eyebrow}><span />{copy.final.eyebrow}</p>
            <h2 className={styles.finalTitle}>{copy.final.line1} <span>{copy.final.line2}</span></h2>
            <p className={styles.finalText}>{copy.final.text}</p>
            <div className={styles.actions}>
              <Link href={localePath(locale, "/request")} className={styles.primary}>
                {copy.final.request}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a href={phoneHref} className={styles.secondary}>
                <Phone size={16} aria-hidden="true" />
                {copy.callOffice} · {settings.officePhone}
              </a>
              <a
                href={waHref(settings.officeWhatsapp, copy.whatsappMessage)}
                target="_blank"
                rel="noreferrer"
                className={styles.secondary}
              >
                <MessageCircle size={16} aria-hidden="true" />
                {copy.final.whatsapp}
              </a>
            </div>
          </div>
        </section>
      </div>
    </HomeShell>
  );
}
