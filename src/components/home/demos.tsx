"use client";

import type { CSSProperties } from "react";
import { Check, ChevronDown, Minus, Phone, PhoneCall, Plus, Ship } from "lucide-react";
import { DemoCursor, DemoFrame, Thumb } from "./DemoFrame";
import { categoryStyle } from "./icons";
import { fill, type HomeCategory, type HomeContainer, type HomeCopy, type HomeProduct } from "./types";
import s from "./demo.module.css";

export const CATALOG_STEPS = 6;
export const JOURNEY_STEPS = 6;
export const REQUEST_STEPS = 10;
export const TRACK_STEPS = 8;

/* ---------- Catalog ---------- */

export function CategoryPicker({
  copy,
  categories,
  chosen,
  active,
}: {
  copy: HomeCopy["catalog"];
  categories: HomeCategory[];
  chosen: string;
  active: boolean;
}) {
  return (
    <div className={s.panel}>
      <p className={s.panelTitle}>{copy.pickerTitle}</p>
      <p className={s.panelText}>{copy.pickerText}</p>
      <div className={s.pickerGrid} data-cursor="rest">
        {categories.slice(0, 8).map((c) => {
          const { icon: Icon, accent } = categoryStyle(c.slug);
          const on = c.slug === chosen;
          return (
            <div
              key={c.slug}
              className={s.pick}
              data-on={on && active}
              data-cursor={on ? "pick" : undefined}
              style={{ "--c": accent } as CSSProperties}
            >
              <Icon size={20} />
              <b>{c.name}</b>
              <small>{fill(copy.count, { n: c.count })}</small>
            </div>
          );
        })}
      </div>
      <DemoCursor target={active ? "pick" : "rest"} click={active} />
    </div>
  );
}

export function CatalogDemo({
  copy,
  tag,
  locale,
  categories,
  products,
  step,
}: {
  copy: HomeCopy["catalog"];
  tag: string;
  locale: string;
  categories: HomeCategory[];
  products: HomeProduct[];
  step: number;
}) {
  const product = products[0];
  const opened = step >= 2 && product;
  const cursor = ["cat", "item", "info", "req", "req", "req"][step];
  return (
    <DemoFrame
      path={opened ? `/${locale}/goods/${product.slug}` : `/${locale}/goods`}
      tag={tag}
      cursor={cursor}
      click={step === 0 || step === 1 || step === 4}
    >
      {opened ? (
        <div className={s.detail}>
          <Thumb src={product.image} className={s.detailImage} />
          <div className={s.detailInfo}>
            <span className={s.crumb}>{categories.find((c) => c.slug === product.category)?.name}</span>
            <p className={s.detailTitle}>{product.name}</p>
            <div className={s.facts} data-cursor="info">
              <div>
                <small>{copy.lotPrice}</small>
                <b>{product.price}</b>
              </div>
              <div>
                <small>{copy.qty}</small>
                <b>
                  {product.qty} {product.unit}
                </b>
              </div>
            </div>
            <p className={s.muted}>{copy.note}</p>
            <span className={s.goldBtn} data-cursor="req" data-pressed={step === 4}>
              {step >= 5 ? <Check size={14} /> : null}
              {step >= 5 ? copy.requested : copy.request}
            </span>
          </div>
        </div>
      ) : (
        <div className={s.catalog}>
          <p className={s.title}>{copy.browse}</p>
          <div className={s.chips}>
            <span className={s.chip}>{copy.all}</span>
            {categories.slice(0, 6).map((c) => (
              <span
                key={c.slug}
                className={s.chip}
                data-on={c.slug === product?.category}
                data-cursor={c.slug === product?.category ? "cat" : undefined}
              >
                {c.name}
              </span>
            ))}
          </div>
          <div className={s.grid}>
            {products.slice(0, 4).map((p, i) => (
              <div key={p.slug} className={s.card} data-cursor={i === 0 ? "item" : undefined} data-on={i === 0 && step >= 1}>
                <Thumb src={p.image} />
                <div className={s.cardBody}>
                  <b>{p.name}</b>
                  <span className={s.price}>{p.price}</span>
                  <small>
                    {copy.qty}: {p.qty}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DemoFrame>
  );
}

/* ---------- Journey ---------- */

export const ROUTE = "M540 60 C 420 40, 380 220, 250 200 S 110 120, 60 150";

export function RouteMap({ copy, code }: { copy: HomeCopy["journey"]; code: string }) {
  return (
    <div className={`${s.panel} ${s.map}`}>
      <p className={s.panelTitle}>{copy.mapTitle}</p>
      <p className={s.panelText}>{code}</p>
      <div className={s.mapArea}>
        <svg viewBox="0 0 600 260" preserveAspectRatio="none" className={s.mapSvg}>
          <path d={ROUTE} className={s.routeBase} />
          <path d={ROUTE} className={s.routeLine} pathLength={1} />
        </svg>
        <span className={s.pin} style={{ left: "90%", top: "23%" }}>
          {copy.japan}
        </span>
        <span className={s.pin} style={{ left: "10%", top: "58%" }}>
          {copy.lagos}
        </span>
        <span className={s.ship} data-route-ship="">
          <Ship size={20} />
        </span>
      </div>
    </div>
  );
}

export function JourneyDemo({
  copy,
  tag,
  locale,
  box,
  statuses,
  step,
}: {
  copy: HomeCopy["journey"];
  tag: string;
  locale: string;
  box: HomeContainer;
  statuses: string[];
  step: number;
}) {
  return (
    <DemoFrame path={`/${locale}/containers/${box.code}`} tag={tag} cursor={`st${step}`} click>
      <div className={s.journey}>
        <div className={s.headRow}>
          <div>
            <span className={s.crumb}>{box.code}</span>
            <p className={s.title}>{box.title}</p>
            <p className={s.muted}>
              {box.origin} → {box.destination} · {copy.eta}: {box.eta}
            </p>
          </div>
          <span className={s.badge}>{statuses[step]}</span>
        </div>
        <ol className={s.timeline} style={{ "--p": step / (statuses.length - 1) } as CSSProperties}>
          {statuses.map((label, i) => (
            <li key={label} data-state={i < step ? "done" : i === step ? "now" : "next"}>
              <i data-cursor={`st${i}`}>{i < step ? <Check size={10} /> : i + 1}</i>
              <span>{label}</span>
            </li>
          ))}
        </ol>
        <div className={s.listHead}>
          <span>{copy.inside}</span>
          <span>{copy.qty}</span>
        </div>
        <ul className={s.rows}>
          {box.items.slice(0, 6).map((item, i) => (
            <li key={`${item.name}-${i}`} data-lit={step >= 1}>
              <Thumb src={item.image} className={s.rowThumb} />
              <span>{item.name}</span>
              <b>{item.qty}</b>
            </li>
          ))}
        </ul>
      </div>
    </DemoFrame>
  );
}

/* ---------- Request ---------- */

export function RequestPanel({ copy, products }: { copy: HomeCopy["request"]; products: HomeProduct[] }) {
  return (
    <div className={`${s.panel} ${s.sheet}`}>
      <span className={s.clip} />
      <p className={s.panelTitle}>{copy.panelTitle}</p>
      <p className={s.panelText}>{copy.items}</p>
      <div className={s.sheetLines}>
        {products.slice(0, 4).map((p, i) => (
          <div key={p.slug} style={{ "--i": i } as CSSProperties}>
            <span className={s.box} />
            {p.name}
          </div>
        ))}
      </div>
    </div>
  );
}

export function RequestDemo({
  copy,
  tag,
  locale,
  products,
  step,
}: {
  copy: HomeCopy["request"];
  tag: string;
  locale: string;
  products: HomeProduct[];
  step: number;
}) {
  const list = products.slice(0, 4);
  const cursor = ["p0", "p1", "p2", "plus", "name", "phone", "pickup", "submit", "submit", null][step];
  const field = (key: string, label: string, value: string, at: number, select = false) => (
    <div className={s.field}>
      <small>{label}</small>
      <span data-cursor={key} data-on={step === at}>
        {step >= at ? value : "\u00a0"}
        {select ? <ChevronDown size={12} /> : null}
      </span>
    </div>
  );
  return (
    <DemoFrame path={`/${locale}/request`} tag={tag} cursor={cursor} click={step !== 4 && step !== 5}>
      {step >= 9 ? (
        <div className={s.done}>
          <span className={s.doneIcon}>
            <Check size={22} />
          </span>
          <p className={s.title}>{copy.done}</p>
          <small>{copy.code}</small>
          <p className={s.code}>ND-8F3K2A</p>
          <p className={s.callNote}>
            <Phone size={16} />
            {copy.callNow}
          </p>
        </div>
      ) : (
        <div className={s.form}>
          <div className={s.formCol}>
            <p className={s.title}>{copy.items}</p>
            {list.map((p, i) => {
              const on = i < 3 && step >= i;
              const base = Math.max(p.qty, 1);
              const qty = i === 0 && step >= 3 ? base + (base > 20 ? 10 : 2) : base;
              return (
                <div key={p.slug} className={s.option} data-on={on}>
                  <span className={s.box} data-cursor={`p${i}`}>{on ? <Check size={10} /> : null}</span>
                  <Thumb src={p.image} className={s.rowThumb} />
                  <span className={s.grow}>{p.name}</span>
                  {on ? (
                    <span className={s.stepper}>
                      <Minus size={10} />
                      <b>{qty}</b>
                      <span data-cursor={i === 0 ? "plus" : undefined}>
                        <Plus size={10} />
                      </span>
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className={s.formCol}>
            <p className={s.title}>{copy.buyer}</p>
            {field("name", copy.name, copy.sampleName, 4)}
            {field("phone", copy.phone, copy.samplePhone, 5)}
            <div className={s.hideSmall}>{field("city", copy.city, copy.sampleCity, 5)}</div>
            {field("pickup", copy.pickup, copy.pickupValue, 6, true)}
            <span className={s.goldBtn} data-cursor="submit" data-pressed={step === 8}>
              {copy.submit}
            </span>
          </div>
        </div>
      )}
    </DemoFrame>
  );
}

/* ---------- Tracking ---------- */

export function CallCard({ copy, phone, active }: { copy: HomeCopy["track"]; phone: string; active: boolean }) {
  return (
    <div className={`${s.panel} ${s.call}`}>
      <span className={s.callRing}>
        <PhoneCall size={28} />
      </span>
      <p className={s.panelTitle}>{copy.calling}</p>
      <p className={s.callNumber}>{phone}</p>
      <span className={s.badge}>{copy.connected}</span>
      <div className={s.agreed} data-on={active}>
        <Check size={14} />
        <span>
          {copy.agreed}
          <b>₦450,000</b>
        </span>
      </div>
      <small className={s.sample}>{copy.sample}</small>
    </div>
  );
}

const naira = (n: number) => `₦${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

export function TrackDemo({
  copy,
  tag,
  locale,
  statuses,
  products,
  step,
}: {
  copy: HomeCopy["track"];
  tag: string;
  locale: string;
  statuses: string[];
  products: HomeProduct[];
  step: number;
}) {
  const idx = Math.max(0, step - 1);
  const total = idx >= 2 ? 1500000 : 0;
  const deposit = idx >= 2 ? 450000 : 0;
  const paid = idx >= 4 ? total : idx >= 3 ? deposit : 0;
  const money = (n: number) => (total ? naira(n) : "—");
  return (
    <DemoFrame path={`/${locale}/track?code=ND-8F3K2A`} tag={tag} cursor={step === 0 ? "code" : `t${idx}`} click={step > 0}>
      <div className={s.track}>
        <div className={s.trackMain}>
          <div className={s.codeRow} data-cursor="code">
            <small>{copy.code}</small>
            <b>ND-8F3K2A</b>
          </div>
          <p className={s.title}>{statuses[idx]}</p>
          <ol className={s.steps}>
            {statuses.map((label, i) => (
              <li key={label} data-state={i < idx ? "done" : i === idx ? "now" : "next"}>
                <i data-cursor={`t${i}`}>{i < idx ? <Check size={9} /> : null}</i>
                <span>{label}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className={s.trackSide}>
          <ul className={`${s.rows} ${s.hideSmall}`}>
            {products.slice(0, 3).map((p) => (
              <li key={p.slug} data-lit="true">
                <Thumb src={p.image} className={s.rowThumb} />
                <span>{p.name}</span>
                <b>{p.qty}</b>
              </li>
            ))}
          </ul>
          <dl className={s.money}>
            <div>
              <dt>{copy.total}</dt>
              <dd>{money(total)}</dd>
            </div>
            <div>
              <dt>{copy.deposit}</dt>
              <dd>{money(deposit)}</dd>
            </div>
            <div>
              <dt>{copy.paid}</dt>
              <dd>{money(paid)}</dd>
            </div>
            <div className={s.balance}>
              <dt>{copy.balance}</dt>
              <dd>{money(total - paid)}</dd>
            </div>
          </dl>
          <small className={s.sample}>{copy.sample}</small>
        </div>
      </div>
    </DemoFrame>
  );
}
