import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { closeChat } from "../../actions";
import { ChatReply } from "./ChatReply";
import { telHref } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ChatDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const { id } = await params;
  const chat = await prisma.chatConversation.findUnique({ where: { id } });
  if (!chat) notFound();

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink">{chat.visitorName}</h1>
          <p className="text-muted">
            {chat.phone ? <a href={telHref(chat.phone)}>{chat.phone}</a> : "No phone"} · {chat.locale}
          </p>
        </div>
        <form action={closeChat}>
          <input type="hidden" name="id" value={chat.id} />
          <button className="rounded-full border border-line px-4 py-2 text-sm">Close chat</button>
        </form>
      </div>
      <ChatReply id={chat.id} />
    </div>
  );
}
