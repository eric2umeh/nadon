import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { alertOffice } from "@/lib/email";

export async function POST(req: Request) {
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

  const conversation = await prisma.chatConversation.create({
    data: {
      visitorName: name,
      phone: String(body.phone || ""),
      email: String(body.email || ""),
      locale: String(body.locale || "en"),
      messages: {
        create: {
          sender: "VISITOR",
          body: String(body.message || "Hello"),
          language: String(body.locale || "en"),
        },
      },
    },
  });

  await alertOffice(
    `New website chat from ${name}`,
    `${name} started a chat.\nPhone: ${body.phone || "—"}\nLanguage: ${body.locale || "en"}\n\nMessage:\n${body.message || "Hello"}\n\nOpen admin chat to reply.`,
  );

  return NextResponse.json({ id: conversation.id });
}
