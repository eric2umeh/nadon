"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Phone, Search, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { localePath, localize, t, type Messages } from "@/lib/i18n";
import { telHref } from "@/lib/format";
import styles from "./chrome.module.css";

export function HomeHeader({
  locale,
  messages,
  phone,
  categories,
}: {
  locale: string;
  messages: Messages;
  phone: string;
  categories: { slug: string; nameEn: string; nameFr: string }[];
}) {
  const [open, setOpen] = useState(false);
  const other = locale === "en" ? "fr" : "en";
  const h = messages.home.header;
  const close = () => setOpen(false);

  return (
    <header className={styles.header} data-home-header>
      <div className={styles.headerRow}>
        <Link href={localePath(locale, "/")} aria-label="Nadon" className={styles.headerLogo}>
          <Logo light markClassName="h-8 w-8" />
        </Link>
        <nav className={styles.headerNav}>
          <Link href={localePath(locale, "/goods")}>{t(messages, "nav.goods")}</Link>
          <Link href={localePath(locale, "/containers")}>{t(messages, "nav.containers")}</Link>
          <Link href={localePath(locale, "/contact")}>{t(messages, "nav.contact")}</Link>
        </nav>
        <form action={localePath(locale, "/goods")} className={styles.headerSearch} role="search">
          <Search size={15} aria-hidden="true" />
          <input name="q" placeholder={t(messages, "shop.search")} aria-label={h.search} />
        </form>
        <div className={styles.headerActions}>
          <Link href={localePath(locale, "/track")} className={styles.headerTrack}>
            {t(messages, "shop.track")}
          </Link>
          <Link href={localePath(other, "/")} className={styles.headerLang} aria-label={h.switchTo} hrefLang={other}>
            {other.toUpperCase()}
          </Link>
          <Link href={localePath(locale, "/request")} className={styles.headerCta}>
            {t(messages, "shop.request")}
          </Link>
          <button
            type="button"
            className={styles.headerMenu}
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? h.close : h.menu}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open ? (
        <div className={styles.mobileMenu}>
          <form action={localePath(locale, "/goods")} className={styles.mobileSearch} role="search">
            <Search size={15} aria-hidden="true" />
            <input name="q" placeholder={t(messages, "shop.search")} aria-label={h.search} />
          </form>
          <div className={styles.mobileLinks}>
            <Link href={localePath(locale, "/goods")} onClick={close}>{t(messages, "nav.goods")}</Link>
            <Link href={localePath(locale, "/containers")} onClick={close}>{t(messages, "nav.containers")}</Link>
            <Link href={localePath(locale, "/track")} onClick={close}>{t(messages, "nav.track")}</Link>
            <Link href={localePath(locale, "/wish")} onClick={close}>{t(messages, "nav.wish")}</Link>
            <Link href={localePath(locale, "/contact")} onClick={close}>{t(messages, "nav.contact")}</Link>
            {categories.map((c) => (
              <Link key={c.slug} href={localePath(locale, `/goods?cat=${c.slug}`)} onClick={close}>
                {localize(locale, c.nameEn, c.nameFr)}
              </Link>
            ))}
          </div>
          <a href={telHref(phone)} className={styles.mobilePhone}>
            <Phone size={14} aria-hidden="true" />
            {phone}
          </a>
        </div>
      ) : null}
    </header>
  );
}
