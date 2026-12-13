import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { money } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { deleteContainerItem, saveContainerItem } from "../../actions";
import { ContainerForm } from "../ContainerForm";

export const dynamic = "force-dynamic";

export default async function EditContainerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const { id } = await params;
  const [container, products] = await Promise.all([
    prisma.container.findUnique({
      where: { id },
      include: { items: { include: { product: true } } },
    }),
    prisma.product.findMany({ where: { active: true }, orderBy: { nameEn: "asc" } }),
  ]);
  if (!container) notFound();

  return (
    <div className="grid gap-10">
      <div>
        <h1 className="font-display mb-6 text-3xl text-ink">Edit container</h1>
        <ContainerForm container={container} />
      </div>
      <div className="rounded-3xl bg-navy-2 p-6">
        <h2 className="font-display text-2xl text-ink">Goods in this container</h2>
        <form action={saveContainerItem} className="mt-4 grid gap-3 md:grid-cols-4">
          <input type="hidden" name="containerId" value={container.id} />
          <select name="productId" className="rounded-xl border border-line px-3 py-3">
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nameEn}
              </option>
            ))}
          </select>
          <input name="quantity" type="number" placeholder="Quantity" className="rounded-xl border border-line px-3 py-3" />
          <input name="lotPrice" type="number" placeholder="Lot price" className="rounded-xl border border-line px-3 py-3" />
          <button className="rounded-full bg-navy px-4 py-3 font-semibold text-cream">Add / update</button>
        </form>
        <table className="mt-6 w-full text-left text-sm">
          <thead>
            <tr className="text-muted">
              <th className="py-2">Goods</th>
              <th>Qty</th>
              <th>Lot price</th>
              <th>Booked</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {container.items.map((item) => (
              <tr key={item.id} className="border-t border-line">
                <td className="py-2">{item.product.nameEn}</td>
                <td>{item.quantity}</td>
                <td>{money(item.lotPrice)}</td>
                <td>{item.reservedQty}</td>
                <td>
                  <form action={deleteContainerItem}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="containerId" value={container.id} />
                    <button className="text-red-700">Remove</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
