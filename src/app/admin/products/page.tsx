import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isAdmin } from "@/lib/auth";
import { money } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { deleteProduct } from "../actions";

export const dynamic = "force-dynamic";

export default async function ProductsAdmin() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const products = await prisma.product.findMany({
    include: { category: true, stock: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl text-ink">Goods</h1>
        <Link href="/admin/products/new" className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream">
          Add goods
        </Link>
      </div>
      <div className="mt-6 overflow-x-auto rounded-3xl bg-navy-2">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-navy-2">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Lot price</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{p.nameEn}</p>
                  <p className="text-xs text-muted">{p.active ? "On website" : "Hidden"}</p>
                </td>
                <td className="px-4 py-3">{p.category.nameEn}</td>
                <td className="px-4 py-3">{money(p.lotPrice)}</td>
                <td className="px-4 py-3">{p.typicalQty}</td>
                <td className="px-4 py-3">{p.stock?.quantity ?? 0}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-3">
                    <Link href={`/admin/products/${p.id}`} className="font-semibold text-ink">
                      Edit
                    </Link>
                    {isAdmin(user) ? (
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="text-red-700">Delete</button>
                      </form>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
