"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, Search, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import type { Messages } from "@/lib/i18n";
import { localePath, t } from "@/lib/i18n";
import { telHref } from "@/lib/format";
import { Logo } from "@/components/Logo";
import { HomeHeader } from "@/components/home/HomeHeader";
import homeStyles from "@/components/home/chrome.module.css";

function useIsHome(locale: string) {
  const pathname = usePathname();
  return pathname === `/${locale}` || pathname === `/${locale}/`;
}

type Cat = { slug: string; nameEn: string; nameFr: string };

export function SiteHeader({
  locale,
  messages,
  phone,
  categories = [],
}: {
  locale: string;
  messages: Messages;
  phone: string;
  categories?: Cat[];
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isHome = useIsHome(locale);
  if (isHome) {
    return <HomeHeader locale={locale} messages={messages} phone={phone} categories={categories} />;
  }
  const rest = pathname.replace(/^\/(en|fr)/, "") || "/";
  const other = locale === "en" ? "fr" : "en";

  const catLinks = [
    { href: "/", label: t(messages, "nav.home") },
    ...categories.map((c) => ({
      href: `/goods?cat=${c.slug}`,
      label: locale === "fr" ? c.nameFr : c.nameEn,
    })),
    { href: "/containers", label: t(messages, "nav.containers") },
    { href: "/contact", label: t(messages, "nav.contact") },
  ];

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-navy text-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] md:px-8">
          <p className="truncate">{t(messages, "shop.welcome")} · {t(messages, "topbar.from")}</p>
          <div className="flex items-center gap-4">
            <a href={telHref(phone)} className="hidden items-center gap-1 sm:inline-flex">
              <Phone className="h-3 w-3" />
              {phone}
            </a>
            <Link href={`/${other}${rest}`} className="uppercase">
              {other === "fr" ? "FR" : "EN"}
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-line bg-cream">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:gap-6 md:px-8">
          <Link href={localePath(locale, "/")} className="flex shrink-0 items-center" aria-label="Nadon">
            <Logo />
          </Link>

          <form
            action={localePath(locale, "/goods")}
            className="hidden flex-1 md:flex"
          >
            <div className="flex w-full overflow-hidden rounded-full border border-line bg-paper">
              <input
                name="q"
                placeholder={t(messages, "shop.search")}
                className="min-w-0 flex-1 bg-transparent px-5 py-2.5 text-sm outline-none"
              />
              <button
                className="m-1 grid h-9 w-9 place-items-center rounded-full bg-navy text-cream"
                aria-label={t(messages, "goods.search")}
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href={localePath(locale, "/track")}
              className="hidden rounded-full px-3 py-2 text-sm font-semibold text-ink md:inline"
            >
              {t(messages, "shop.track")}
            </Link>
            <Link
              href={localePath(locale, "/request")}
              className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream"
            >
              <ShoppingBag className="h-4 w-4" />
              {t(messages, "shop.request")}
            </Link>
            <button
              className="md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        <nav className="mx-auto hidden max-w-7xl gap-6 overflow-x-auto px-4 pb-3 text-sm font-medium text-ink/80 md:flex md:px-8">
          {catLinks.map((link) => (
            <Link key={link.href} href={localePath(locale, link.href)} className="whitespace-nowrap hover:text-navy">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      {open ? (
        <div className="border-b border-line bg-cream px-4 py-4 md:hidden">
          <form action={localePath(locale, "/goods")} className="mb-3">
            <input
              name="q"
              placeholder={t(messages, "shop.search")}
              className="w-full rounded-full border border-line px-4 py-2 text-sm"
            />
          </form>
          {catLinks.map((link) => (
            <Link
              key={link.href}
              href={localePath(locale, link.href)}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-2 py-2"
            >
              {link.label}
            </Link>
          ))}
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter({
  locale,
  messages,
  phone,
  address,
}: {
  locale: string;
  messages: Messages;
  phone: string;
  address: string;
}) {
  const isHome = useIsHome(locale);
  return (
    <footer className={isHome ? `${homeStyles.footer} text-white` : "mt-16 bg-[#111827] text-white"}>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 md:px-8">
        <div>
          <Logo light markClassName="h-8 w-8" />
          <p className="mt-4 max-w-xs text-sm text-white/70">{t(messages, "footer.line")}</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">{t(messages, "nav.goods")}</p>
          <div className="mt-3 grid gap-2 text-white/70">
            <Link href={localePath(locale, "/goods")}>{t(messages, "shop.viewAll")}</Link>
            <Link href={localePath(locale, "/containers")}>{t(messages, "nav.containers")}</Link>
            <Link href={localePath(locale, "/wish")}>{t(messages, "nav.wish")}</Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="font-semibold">{t(messages, "nav.contact")}</p>
          <div className="mt-3 grid gap-2 text-white/70">
            <Link href={localePath(locale, "/request")}>{t(messages, "nav.request")}</Link>
            <Link href={localePath(locale, "/track")}>{t(messages, "nav.track")}</Link>
            <Link href={localePath(locale, "/about")}>{t(messages, "about.title")}</Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="font-semibold">{isHome ? messages.home.footerOffice : "Office"}</p>
          <p className="mt-3 text-white/70">{phone}</p>
          <p className="mt-1 text-white/70">{address}</p>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} {t(messages, "footer.rights")}
      </div>
    </footer>
  );
}
