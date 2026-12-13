import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const user = await getSession();
  if (!user) redirect("/admin/login");

  const [products, containers, enquiries, chats, stock] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.container.count({ where: { published: true } }),
    prisma.enquiry.count({ where: { status: { in: ["NEW", "CALLED", "DEPOSIT_SET"] } } }),
    prisma.chatConversation.count({ where: { status: "OPEN" } }),
    prisma.stockItem.aggregate({ _sum: { quantity: true } }),
  ]);

  const recent = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  const cards = [
    ["Goods", products, "/admin/products"],
    ["Containers", containers, "/admin/containers"],
    ["Open requests", enquiries, "/admin/enquiries"],
    ["Open chats", chats, "/admin/chat"],
    ["Pieces in warehouse", stock._sum.quantity ?? 0, "/admin/stock"],
  ];

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Good day, {user.name}</h1>
      <p className="mt-1 text-muted">This is the office board. Call buyers before any money is taken.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={String(href)} className="rounded-3xl bg-navy-2 p-6 shadow-sm">
            <p className="text-sm text-muted">{label}</p>
            <p className="font-display mt-2 text-4xl text-ink">{value}</p>
          </Link>
        ))}
      </div>
      <h2 className="font-display mt-12 text-2xl text-ink">Latest requests</h2>
      <div className="mt-4 overflow-hidden rounded-3xl bg-navy-2">
        <table className="w-full text-left text-sm">
          <thead className="bg-navy-2">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Buyer</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <Link href={`/admin/enquiries/${row.id}`} className="font-semibold text-ink">
                    {row.trackingCode}
                  </Link>
                </td>
                <td className="px-4 py-3">{row.buyerName}</td>
                <td className="px-4 py-3">{row.phone}</td>
                <td className="px-4 py-3">{row.status.replace(/_/g, " ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
