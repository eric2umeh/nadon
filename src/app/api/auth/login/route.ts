import { NextResponse } from "next/server";
import { login } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const user = await login(String(email || ""), String(password || ""));
  if (!user) return NextResponse.json({ error: "Wrong email or password" }, { status: 401 });
  return NextResponse.json({ ok: true, user });
}
