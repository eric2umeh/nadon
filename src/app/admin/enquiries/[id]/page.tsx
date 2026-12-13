import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ENQUIRY_STATUSES, money, telHref, waHref } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { updateEnquiry } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const { id } = await params;
  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });
  if (!enquiry) notFound();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="rounded-3xl bg-navy-2 p-6">
        <p className="text-xs uppercase text-muted">{enquiry.trackingCode}</p>
        <h1 className="font-display text-3xl text-ink">{enquiry.buyerName}</h1>
        <p className="mt-2 text-muted">
          {enquiry.city ? `${enquiry.city}, ` : ""}
          {enquiry.country} · pickup: {enquiry.pickup}
        </p>
        <p className="mt-4">{enquiry.message}</p>
        <ul className="mt-6 space-y-2">
          {enquiry.items.map((item) => (
            <li key={item.id} className="flex justify-between border-b border-line py-2">
              <span>{item.product.nameEn}</span>
              <span>{item.quantity}</span>
            </li>
          ))}
        </ul>
        <form action={updateEnquiry} className="mt-8 grid gap-4">
          <input type="hidden" name="id" value={enquiry.id} />
          <label className="text-sm">
            Status
            <select name="status" defaultValue={enquiry.status} className="mt-1 w-full rounded-xl border border-line px-3 py-3">
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="text-sm">
              Deposit for these items
              <input type="number" name="depositAmount" defaultValue={enquiry.depositAmount} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
            </label>
            <label className="text-sm">
              Total agreed
              <input type="number" name="totalAmount" defaultValue={enquiry.totalAmount} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
            </label>
            <label className="text-sm">
              Amount paid
              <input type="number" name="paidAmount" defaultValue={enquiry.paidAmount} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
            </label>
          </div>
          <label className="text-sm">
            Office note
            <textarea name="staffNote" defaultValue={enquiry.staffNote} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="called" /> I called this buyer now
          </label>
          <button className="rounded-full bg-navy px-6 py-3 font-semibold text-cream">Save request</button>
        </form>
      </div>
      <aside className="space-y-3 rounded-3xl bg-navy p-6 text-cream">
        <p className="text-xs uppercase tracking-wide text-gold">Call first</p>
        <a href={telHref(enquiry.phone)} className="block font-display text-2xl">
          {enquiry.phone}
        </a>
        <a href={waHref(enquiry.phone.replace(/[^\d]/g, ""), `Hello ${enquiry.buyerName}, this is Nadon. Your code is ${enquiry.trackingCode}.`)} className="inline-block rounded-full bg-gold px-4 py-2 text-sm font-semibold text-navy">
          WhatsApp
        </a>
        <p className="pt-4 text-sm text-cream/70">
          Deposit shown to buyer: {money(enquiry.depositAmount)}
        </p>
        {enquiry.lastCallAt ? (
          <p className="text-xs text-cream/60">Last call: {enquiry.lastCallAt.toLocaleString()}</p>
        ) : (
          <p className="text-xs text-gold">Not marked as called yet</p>
        )}
      </aside>
    </div>
  );
}
