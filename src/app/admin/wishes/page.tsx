import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function WishesPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const wishes = await prisma.productWish.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Products people asked for</h1>
      <p className="mt-2 text-muted">Use this when you fill the next containers in Japan.</p>
      <div className="mt-6 grid gap-3">
        {wishes.map((w) => (
          <article key={w.id} className="rounded-3xl bg-navy-2 p-5">
            <p className="font-semibold text-ink">{w.product}</p>
            <p className="text-sm text-muted">
              {w.name} · {w.phone} · {w.country}
            </p>
            {w.notes ? <p className="mt-2 text-sm">{w.notes}</p> : null}
          </article>
        ))}
        {wishes.length === 0 ? <p className="text-muted">None yet.</p> : null}
      </div>
    </div>
  );
}
