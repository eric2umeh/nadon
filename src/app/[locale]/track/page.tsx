import { CallOffice } from "@/components/CallOffice";
import { money } from "@/lib/format";
import { getMessages, localize, t } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { ENQUIRY_STATUSES } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function TrackPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ code?: string }>;
}) {
  const { locale } = await params;
  const { code } = await searchParams;
  const messages = getMessages(locale);
  const settings = await getSettings();
  const enquiry = code
    ? await prisma.enquiry.findUnique({
        where: { trackingCode: code.trim().toUpperCase() },
        include: { items: { include: { product: true } } },
      })
    : null;

  const idx = enquiry
    ? ENQUIRY_STATUSES.indexOf(enquiry.status as (typeof ENQUIRY_STATUSES)[number])
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl text-ink">{t(messages, "track.title")}</h1>
      <p className="mt-2 text-muted">{t(messages, "track.text")}</p>
      <form className="mt-8 flex gap-3">
        <input
          name="code"
          defaultValue={code}
          placeholder={t(messages, "track.placeholder")}
          className="flex-1 rounded-full border border-line bg-navy-2 px-5 py-3 uppercase"
        />
        <button className="rounded-full bg-navy px-6 py-3 font-semibold text-cream">
          {t(messages, "track.button")}
        </button>
      </form>

      {code && !enquiry ? (
        <p className="mt-8 rounded-2xl bg-navy-2 p-4 text-muted">{t(messages, "track.notFound")}</p>
      ) : null}

      {enquiry ? (
        <div className="mt-10 rounded-3xl border border-line bg-navy-2 p-6">
          <p className="text-xs uppercase tracking-wide text-muted">{enquiry.trackingCode}</p>
          <p className="font-display mt-1 text-2xl text-ink">
            {t(messages, `enquiryStatus.${enquiry.status}`)}
          </p>
          <ol className="mt-6 grid gap-2">
            {ENQUIRY_STATUSES.filter((s) => s !== "CANCELLED").map((status, i) => (
              <li
                key={status}
                className={`rounded-xl px-4 py-2 text-sm ${
                  i <= idx ? "bg-navy text-cream" : "bg-navy-2 text-muted"
                }`}
              >
                {t(messages, `enquiryStatus.${status}`)}
              </li>
            ))}
          </ol>
          <h2 className="mt-8 font-semibold text-ink">{t(messages, "track.items")}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {enquiry.items.map((item) => (
              <li key={item.id}>
                {localize(locale, item.product.nameEn, item.product.nameFr)} — {item.quantity}
              </li>
            ))}
          </ul>
          {enquiry.depositAmount || enquiry.totalAmount ? (
            <dl className="mt-6 grid gap-2 text-sm">
              <div className="flex justify-between">
                <dt>{t(messages, "track.deposit")}</dt>
                <dd>{money(enquiry.depositAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>{t(messages, "track.total")}</dt>
                <dd>{money(enquiry.totalAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>{t(messages, "track.paid")}</dt>
                <dd>{money(enquiry.paidAmount)}</dd>
              </div>
              <div className="flex justify-between font-semibold">
                <dt>{t(messages, "track.balance")}</dt>
                <dd>{money(Math.max(enquiry.totalAmount - enquiry.paidAmount, 0))}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-6 text-sm text-muted">{t(messages, "request.doneText")}</p>
          )}
        </div>
      ) : null}

      <div className="mt-10">
        <CallOffice
          phone={settings.officePhone}
          whatsapp={settings.officeWhatsapp}
          callLabel={t(messages, "track.call")}
        />
      </div>
    </div>
  );
}
