import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { trackingCode } from "@/lib/format";
import { alertOffice } from "@/lib/email";

const schema = z.object({
  buyerName: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().optional().default(""),
  country: z.string().min(2),
  city: z.string().optional().default(""),
  pickup: z.string().optional().default("ALABA"),
  message: z.string().optional().default(""),
  language: z.string().optional().default("en"),
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().positive() })).min(1),
});

export async function POST(req: Request) {
  const body = schema.safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  let code = trackingCode();
  while (await prisma.enquiry.findUnique({ where: { trackingCode: code } })) {
    code = trackingCode();
  }

  const enquiry = await prisma.enquiry.create({
    data: {
      trackingCode: code,
      buyerName: body.data.buyerName,
      phone: body.data.phone,
      email: body.data.email || "",
      country: body.data.country,
      city: body.data.city || "",
      pickup: body.data.pickup || "ALABA",
      message: body.data.message || "",
      language: body.data.language || "en",
      items: { create: body.data.items },
    },
    include: { items: { include: { product: true } } },
  });

  const itemLines = enquiry.items
    .map((i) => `- ${i.product.nameEn}: ${i.quantity}`)
    .join("\n");

  await alertOffice(
    `New goods request ${enquiry.trackingCode}`,
    `A buyer sent a request.\n\nName: ${enquiry.buyerName}\nPhone: ${enquiry.phone}\nCountry: ${enquiry.country}\nCode: ${enquiry.trackingCode}\n\nItems:\n${itemLines}\n\nPlease call the buyer before any payment.`,
  );

  return NextResponse.json({ trackingCode: enquiry.trackingCode, id: enquiry.id });
}
