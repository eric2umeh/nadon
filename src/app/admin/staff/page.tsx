import { redirect } from "next/navigation";
import { getSession, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveStaff } from "../actions";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  if (!isAdmin(user)) redirect("/admin");
  const staff = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Staff and admin</h1>
      <form action={saveStaff} className="mt-6 grid gap-3 rounded-3xl bg-navy-2 p-6 md:grid-cols-2">
        <input name="name" required placeholder="Name" className="rounded-xl border border-line px-3 py-3" />
        <input name="email" type="email" required placeholder="Email" className="rounded-xl border border-line px-3 py-3" />
        <input name="password" type="password" required placeholder="Password" className="rounded-xl border border-line px-3 py-3" />
        <select name="role" className="rounded-xl border border-line px-3 py-3">
          <option value="STAFF">Staff</option>
          <option value="ADMIN">Admin</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked /> Active
        </label>
        <button className="rounded-full bg-navy px-5 py-3 font-semibold text-cream">Add person</button>
      </form>
      <div className="mt-6 overflow-hidden rounded-3xl bg-navy-2">
        <table className="w-full text-left text-sm">
          <thead className="bg-navy-2">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id} className="border-t border-line">
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3">{s.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
