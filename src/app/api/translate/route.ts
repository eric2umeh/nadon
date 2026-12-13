import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { text, from = "en", to = "fr" } = await req.json();
  if (!text) return NextResponse.json({ text: "" });
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();
    return NextResponse.json({ text: data?.responseData?.translatedText || text });
  } catch {
    return NextResponse.json({ text });
  }
}
