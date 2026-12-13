import Link from "next/link";
import { formatDate } from "@/lib/format";
import { getMessages, localePath, localize, t } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ContainersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const containers = await prisma.container.findMany({
    where: { published: true },
    include: { items: true },
    orderBy: { arrivalDate: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl text-ink">{t(messages, "containers.title")}</h1>
      <p className="mt-2 max-w-xl text-muted">{t(messages, "containers.text")}</p>
      {containers.length === 0 ? (
        <p className="mt-10 text-muted">{t(messages, "containers.empty")}</p>
      ) : (
        <div className="mt-10 grid gap-6">
          {containers.map((box) => {
            const total = box.items.reduce((s, i) => s + i.quantity, 0);
            const reserved = box.items.reduce((s, i) => s + i.reservedQty, 0);
            const pct = total ? Math.round((reserved / total) * 100) : 0;
            return (
              <Link
                key={box.id}
                href={localePath(locale, `/containers/${box.code}`)}
                className="grid overflow-hidden rounded-3xl border border-line bg-navy-2 md:grid-cols-[280px_1fr]"
              >
                <div className="h-48 bg-navy md:h-full">
                  {box.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={box.coverImage} alt="" className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-gold px-3 py-1 text-xs font-semibold text-navy">
                      {t(messages, `status.${box.status}`)}
                    </span>
                    <span className="text-xs uppercase tracking-wide text-muted">{box.code}</span>
                  </div>
                  <h2 className="font-display mt-3 text-2xl text-ink">
                    {localize(locale, box.titleEn, box.titleFr)}
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    {t(messages, "containers.from")} {box.origin} · {t(messages, "containers.to")}{" "}
                    {box.destination}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {t(messages, "containers.eta")}: {formatDate(box.arrivalDate, locale)}
                  </p>
                  <div className="mt-4 max-w-md">
                    <div className="mb-1 flex justify-between text-xs text-muted">
                      <span>
                        {box.items.length} {t(messages, "containers.items")}
                      </span>
                      <span>
                        {pct}% {t(messages, "containers.booked")}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-navy-2">
                      <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
