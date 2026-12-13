import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateStock } from "../actions";

export const dynamic = "force-dynamic";

export default async function StockPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const products = await prisma.product.findMany({
    include: { stock: true },
    orderBy: { nameEn: "asc" },
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Warehouse stock</h1>
      <p className="mt-2 text-muted">
        After a container is offloaded, put the quantity here. This is the wholesale stock, not shop pieces.
      </p>
      <div className="mt-6 grid gap-4">
        {products.map((p) => (
          <form key={p.id} action={updateStock} className="grid items-end gap-3 rounded-3xl bg-navy-2 p-4 md:grid-cols-[1.4fr_120px_1fr_1fr_auto]">
            <input type="hidden" name="productId" value={p.id} />
            <p className="font-medium text-ink">{p.nameEn}</p>
            <label className="text-xs">
              Quantity
              <input
                name="quantity"
                type="number"
                defaultValue={p.stock?.quantity ?? 0}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              />
            </label>
            <label className="text-xs">
              Place
              <input
                name="location"
                defaultValue={p.stock?.location ?? "Warehouse, Alaba"}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              />
            </label>
            <label className="text-xs">
              Note
              <input
                name="notes"
                defaultValue={p.stock?.notes ?? ""}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              />
            </label>
            <button className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream">Save</button>
          </form>
        ))}
      </div>
    </div>
  );
}
