import Link from "next/link";
import { notFound } from "next/navigation";
import { CallOffice } from "@/components/CallOffice";
import { formatDate, money } from "@/lib/format";
import { getMessages, localePath, localize, t } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { CONTAINER_STATUSES } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ContainerDetailPage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale, code } = await params;
  const messages = getMessages(locale);
  const settings = await getSettings();
  const box = await prisma.container.findUnique({
    where: { code },
    include: { items: { include: { product: true }, orderBy: { product: { sortOrder: "asc" } } } },
  });
  if (!box || !box.published) notFound();

  const idx = CONTAINER_STATUSES.indexOf(box.status as (typeof CONTAINER_STATUSES)[number]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <p className="text-sm text-muted">
        <Link href={localePath(locale, "/containers")}>{t(messages, "nav.containers")}</Link>
        {" / "}
        {box.code}
      </p>
      <div className="mt-4 overflow-hidden rounded-3xl bg-navy text-cream">
        {box.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={box.coverImage} alt="" className="h-56 w-full object-cover opacity-70" />
        ) : (
          <div className="h-24" />
        )}
      </div>
      <h1 className="font-display mt-6 text-4xl text-ink">
        {localize(locale, box.titleEn, box.titleFr)}
      </h1>
      <p className="mt-2 text-muted">
        {t(messages, "containers.from")} {box.origin} · {t(messages, "containers.to")} {box.destination} ·{" "}
        {t(messages, "containers.eta")} {formatDate(box.arrivalDate, locale)}
      </p>
      <p className="mt-4 max-w-3xl text-muted">{localize(locale, box.notesEn, box.notesFr)}</p>

      <ol className="mt-8 grid gap-2 md:grid-cols-7">
        {CONTAINER_STATUSES.map((status, i) => (
          <li
            key={status}
            className={`rounded-2xl px-3 py-3 text-center text-xs ${
              i <= idx ? "bg-navy text-cream" : "bg-navy-2 border border-line text-muted"
            }`}
          >
            {t(messages, `status.${status}`)}
          </li>
        ))}
      </ol>

      <h2 className="font-display mt-12 text-2xl text-ink">{t(messages, "containers.list")}</h2>
      <p className="mt-2 text-sm text-muted">{t(messages, "containers.note")}</p>
      <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-navy-2">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-navy-2 text-ink">
            <tr>
              <th className="px-4 py-3">Goods</th>
              <th className="px-4 py-3">{t(messages, "containers.qty")}</th>
              <th className="px-4 py-3">{t(messages, "containers.lot")}</th>
              <th className="px-4 py-3">{t(messages, "containers.booked")}</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {box.items.map((item) => (
              <tr key={item.id} className="border-t border-line">
                <td className="px-4 py-3 font-medium text-ink">
                  <Link href={localePath(locale, `/goods/${item.product.slug}`)}>
                    {localize(locale, item.product.nameEn, item.product.nameFr)}
                  </Link>
                </td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3">{money(item.lotPrice, "NGN", locale)}</td>
                <td className="px-4 py-3">
                  {item.quantity
                    ? `${Math.round((item.reservedQty / item.quantity) * 100)}%`
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={localePath(locale, `/request?product=${item.product.slug}`)}
                    className="text-sm font-semibold text-ink"
                  >
                    {t(messages, "containers.request")}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-10">
        <CallOffice
          phone={settings.officePhone}
          whatsapp={settings.officeWhatsapp}
          callLabel={t(messages, "hero.ctaCall")}
        />
      </div>
    </div>
  );
}
