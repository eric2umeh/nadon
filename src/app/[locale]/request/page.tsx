import { CallOffice } from "@/components/CallOffice";
import { getMessages, t } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { RequestForm } from "./RequestForm";

export const dynamic = "force-dynamic";

export default async function RequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ product?: string }>;
}) {
  const { locale } = await params;
  const { product } = await searchParams;
  const messages = getMessages(locale);
  const settings = await getSettings();
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, slug: true, nameEn: true, nameFr: true, typicalQty: true },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl text-ink">{t(messages, "request.title")}</h1>
      <p className="mt-2 max-w-2xl text-muted">{t(messages, "request.text")}</p>
      <div className="mt-8">
        <RequestForm locale={locale} messages={messages} products={products} preset={product} />
      </div>
      <div className="mt-12">
        <CallOffice
          phone={settings.officePhone}
          whatsapp={settings.officeWhatsapp}
          callLabel={t(messages, "hero.ctaCall")}
        />
      </div>
    </div>
  );
}
