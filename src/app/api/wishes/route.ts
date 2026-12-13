import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { alertOffice } from "@/lib/email";

export async function POST(req: Request) {
  const body = await req.json();
  if (!body?.name || !body?.phone || !body?.product) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const wish = await prisma.productWish.create({
    data: {
      name: String(body.name),
      phone: String(body.phone),
      country: String(body.country || ""),
      product: String(body.product),
      notes: String(body.notes || ""),
    },
  });
  await alertOffice(
    "Product request from website",
    `${wish.name} (${wish.phone}) asked for: ${wish.product}\n${wish.notes}`,
  );
  return NextResponse.json({ ok: true });
}
