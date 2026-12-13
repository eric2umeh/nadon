import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ContainersAdmin() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const containers = await prisma.container.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl text-ink">Containers</h1>
        <Link href="/admin/containers/new" className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream">
          Add container
        </Link>
      </div>
      <div className="mt-6 grid gap-4">
        {containers.map((box) => (
          <Link key={box.id} href={`/admin/containers/${box.id}`} className="rounded-3xl bg-navy-2 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs uppercase text-muted">{box.code}</p>
                <p className="font-display text-xl text-ink">{box.titleEn}</p>
              </div>
              <span className="rounded-full bg-navy-2 px-3 py-1 text-xs">{box.status.replace(/_/g, " ")}</span>
            </div>
            <p className="mt-2 text-sm text-muted">
              {box.items.length} items · arrival {formatDate(box.arrivalDate)} · {box.published ? "On website" : "Hidden"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
