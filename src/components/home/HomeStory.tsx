"use client";

import { ClipboardList, Container, PhoneCall, Ship } from "lucide-react";
import { localePath } from "@/lib/i18n";
import { telHref } from "@/lib/format";
import { Chapter } from "./Chapter";
import {
  CATALOG_STEPS,
  CallCard,
  CatalogDemo,
  CategoryPicker,
  JOURNEY_STEPS,
  JourneyDemo,
  REQUEST_STEPS,
  RequestDemo,
  RequestPanel,
  RouteMap,
  TRACK_STEPS,
  TrackDemo,
} from "./demos";
import type { HomeCategory, HomeContainer, HomeCopy, HomeProduct } from "./types";
import styles from "./home.module.css";

export function HomeStory({
  locale,
  copy,
  phone,
  productCount,
  categories,
  catalog,
  picks,
  box,
  containerStatuses,
  orderStatuses,
}: {
  locale: string;
  copy: Pick<HomeCopy, "catalog" | "journey" | "request" | "track" | "watch" | "callOffice" | "illustration" | "demoTag">;
  phone: string;
  productCount: number;
  categories: HomeCategory[];
  catalog: HomeProduct[];
  picks: HomeProduct[];
  box: HomeContainer;
  containerStatuses: string[];
  orderStatuses: string[];
}) {
  const { catalog: c, journey: j, request: r, track: t } = copy;
  const common = { watch: copy.watch, illustration: copy.illustration };
  const chosen = catalog[0]?.category ?? categories[0]?.slug ?? "";
  const ordered = [...categories].sort((a, b) => Number(b.slug === chosen) - Number(a.slug === chosen));
  const stats = [
    [String(productCount), c.stats.goods],
    ["10–20", c.stats.boxes],
    ["3–4", c.stats.months],
    ["2+", c.stats.countries],
  ];

  return (
    <>
      <Chapter
        {...common}
        id="catalog"
        primary
        accent="#2b6cff"
        morph="container"
        shape="container"
        icon={Container}
        eyebrow={c.eyebrow}
        line1={c.line1}
        line2={c.line2}
        text={c.text}
        actions={[
          { href: localePath(locale, "/goods"), label: c.seeGoods },
          { href: telHref(phone), label: copy.callOffice, external: true },
        ]}
        extra={
          <dl className={styles.stats}>
            {stats.map(([v, l]) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        }
        blockLabel={c.block}
        blockDetail={c.blockDetail}
        captions={c.captions}
        steps={CATALOG_STEPS}
        captionAt={[0, 2, 4]}
        panel={(active) => <CategoryPicker copy={c} categories={categories} chosen={chosen} active={active} />}
        demo={(step) => (
          <CatalogDemo copy={c} tag={copy.demoTag} locale={locale} categories={ordered} products={catalog} step={step} />
        )}
      />
      <Chapter
        {...common}
        id="journey"
        reverse
        accent="#38bdf8"
        morph="route"
        shape="ship"
        icon={Ship}
        eyebrow={j.eyebrow}
        line1={j.line1}
        line2={j.line2}
        text={j.text}
        actions={[{ href: localePath(locale, "/containers"), label: j.cta }]}
        blockLabel={j.block}
        blockDetail={j.blockDetail}
        captions={j.captions}
        steps={JOURNEY_STEPS}
        captionAt={[0, 2, 4]}
        panel={() => <RouteMap copy={j} code={box.code} />}
        demo={(step) => (
          <JourneyDemo copy={j} tag={copy.demoTag} locale={locale} box={box} statuses={containerStatuses} step={step} />
        )}
      />
      <Chapter
        {...common}
        id="request"
        accent="#6d5ef6"
        morph="unfold"
        shape="clipboard"
        icon={ClipboardList}
        eyebrow={r.eyebrow}
        line1={r.line1}
        line2={r.line2}
        text={r.text}
        actions={[{ href: localePath(locale, "/request"), label: r.cta }]}
        blockLabel={r.block}
        blockDetail={r.blockDetail}
        captions={r.captions}
        steps={REQUEST_STEPS}
        captionAt={[0, 3, 8]}
        panel={() => <RequestPanel copy={r} products={picks} />}
        demo={(step) => <RequestDemo copy={r} tag={copy.demoTag} locale={locale} products={picks} step={step} />}
      />
      <Chapter
        {...common}
        id="track"
        reverse
        accent="#ffc43d"
        morph="flip"
        shape="phone"
        icon={PhoneCall}
        eyebrow={t.eyebrow}
        line1={t.line1}
        line2={t.line2}
        text={t.text}
        actions={[{ href: localePath(locale, "/track"), label: t.cta }]}
        blockLabel={t.block}
        blockDetail={t.blockDetail}
        captions={t.captions}
        steps={TRACK_STEPS}
        captionAt={[0, 4, 6]}
        panel={(active) => <CallCard copy={t} phone={phone} active={active} />}
        demo={(step) => (
          <TrackDemo copy={t} tag={copy.demoTag} locale={locale} statuses={orderStatuses} products={picks} step={step} />
        )}
      />
    </>
  );
}
