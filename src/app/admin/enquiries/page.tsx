import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EnquiriesPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const rows = await prisma.enquiry.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Buyer requests</h1>
      <p className="mt-2 text-muted">Call the buyer first. Then put the deposit for the items they asked for.</p>
      <div className="mt-6 overflow-x-auto rounded-3xl bg-navy-2">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-navy-2">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Buyer</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <Link href={`/admin/enquiries/${row.id}`} className="font-semibold text-ink">
                    {row.trackingCode}
                  </Link>
                </td>
                <td className="px-4 py-3">{row.buyerName}</td>
                <td className="px-4 py-3">{row.phone}</td>
                <td className="px-4 py-3">{row.country}</td>
                <td className="px-4 py-3">{row.items.length}</td>
                <td className="px-4 py-3">{row.status.replace(/_/g, " ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
