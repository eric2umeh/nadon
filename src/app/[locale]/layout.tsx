import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatWidget } from "@/components/ChatWidget";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { getMessages, isLocale, t } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const messages = getMessages(locale);
  return {
    title: t(messages, "meta.title"),
    description: t(messages, "meta.description"),
    alternates: {
      languages: { en: "/en", fr: "/fr" },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const settings = await getSettings();
  const categories = await prisma.category.findMany({
    where: { products: { some: { active: true } } },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, nameEn: true, nameFr: true },
  });

  return (
    <>
      <SiteHeader
        locale={locale}
        messages={messages}
        phone={settings.officePhone}
        categories={categories}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        locale={locale}
        messages={messages}
        phone={settings.officePhone}
        address={settings.officeAddress}
      />
      <ChatWidget locale={locale} messages={messages} />
    </>
  );
}
