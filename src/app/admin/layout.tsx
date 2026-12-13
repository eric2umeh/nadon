import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "./actions";

const links = [
  ["/", "Home board"],
  ["/products", "Goods"],
  ["/containers", "Containers"],
  ["/stock", "Stock"],
  ["/enquiries", "Requests"],
  ["/chat", "Chat"],
  ["/media", "Photos & videos"],
  ["/wishes", "Asked products"],
  ["/settings", "Office details"],
  ["/staff", "Staff"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  // login page is nested; check pathname via children only — login has its own full screen
  return (
    <AdminShell user={user}>{children}</AdminShell>
  );
}

function AdminShell({
  user,
  children,
}: {
  user: Awaited<ReturnType<typeof getSession>>;
  children: React.ReactNode;
}) {
  if (!user) {
    return <>{children}</>;
  }
  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 hidden w-60 overflow-y-auto bg-navy p-5 text-cream md:block">
        <p className="font-display text-xl text-gold">Nadon</p>
        <p className="mt-1 text-xs text-cream/70">
          {user.name} · {user.role === "ADMIN" ? "Admin" : "Staff"}
        </p>
        <nav className="mt-8 grid gap-1 text-sm">
          {links.map(([href, label]) => {
            if (href === "/staff" && user.role !== "ADMIN") return null;
            if (href === "/settings" && user.role !== "ADMIN") return null;
            return (
              <Link
                key={href}
                href={`/admin${href === "/" ? "" : href}`}
                className="rounded-xl px-3 py-2 hover:bg-navy-2/10"
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <form action={logoutAction} className="mt-8">
          <button className="text-sm text-gold">Sign out</button>
        </form>
        <Link href="/en" className="mt-4 block text-xs text-cream/60">
          View website
        </Link>
      </aside>
      <div className="md:pl-60">
        <header className="flex items-center justify-between border-b border-line bg-paper px-4 py-3 md:hidden">
          <p className="font-display text-ink">Nadon</p>
          <form action={logoutAction}>
            <button className="text-sm">Sign out</button>
          </form>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b border-line bg-paper px-3 py-2 text-sm md:hidden">
          {links.map(([href, label]) => (
            <Link key={href} href={`/admin${href === "/" ? "" : href}`} className="whitespace-nowrap rounded-full bg-navy-2 px-3 py-1">
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 md:p-8">{children}</div>
      </div>
    </div>
  );
}
