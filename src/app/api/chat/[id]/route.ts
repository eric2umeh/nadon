import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { alertOffice } from "@/lib/email";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const conversation = await prisma.chatConversation.findUnique({
    where: { id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(conversation);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const session = await getSession();
  const sender = body.sender === "STAFF" ? "STAFF" : "VISITOR";
  if (sender === "STAFF" && !session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversation = await prisma.chatConversation.findUnique({ where: { id } });
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const message = await prisma.chatMessage.create({
    data: {
      conversationId: id,
      sender,
      staffId: sender === "STAFF" ? session?.id : null,
      body: String(body.body || ""),
      language: String(body.language || conversation.locale),
    },
  });

  await prisma.chatConversation.update({
    where: { id },
    data: { lastAt: new Date(), status: "OPEN" },
  });

  if (sender === "VISITOR") {
    await alertOffice(
      `Chat message from ${conversation.visitorName}`,
      `${conversation.visitorName}: ${message.body}`,
    );
  }

  return NextResponse.json(message);
}
