import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ChatListPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const chats = await prisma.chatConversation.findMany({
    include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { lastAt: "desc" },
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Website chat</h1>
      <p className="mt-2 text-muted">New chats also go to the office email.</p>
      <div className="mt-6 grid gap-3">
        {chats.map((chat) => (
          <Link key={chat.id} href={`/admin/chat/${chat.id}`} className="rounded-3xl bg-navy-2 p-5">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-ink">{chat.visitorName}</p>
              <span className="text-xs uppercase text-muted">{chat.status}</span>
            </div>
            <p className="mt-1 text-sm text-muted">{chat.phone || "No phone"} · {chat.locale.toUpperCase()}</p>
            <p className="mt-2 line-clamp-1 text-sm">{chat.messages[0]?.body}</p>
          </Link>
        ))}
        {chats.length === 0 ? <p className="text-muted">No chats yet.</p> : null}
      </div>
    </div>
  );
}
