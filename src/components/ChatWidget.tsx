"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Messages } from "@/lib/i18n";
import { t } from "@/lib/i18n";

type ChatMsg = {
  id: string;
  sender: string;
  body: string;
  language: string;
  createdAt: string;
};

export const OPEN_CHAT_EVENT = "nadon:open-chat";

export function ChatWidget({ locale, messages }: { locale: string; messages: Messages }) {
  const pathname = usePathname();
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [list, setList] = useState<ChatMsg[]>([]);
  const [translated, setTranslated] = useState<Record<string, string>>({});
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const restore = window.setTimeout(() => {
      const saved = localStorage.getItem("nadon_chat_id");
      if (saved) setConversationId(saved);
    }, 0);
    const openChat = () => setOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, openChat);
    return () => {
      window.clearTimeout(restore);
      window.removeEventListener(OPEN_CHAT_EVENT, openChat);
    };
  }, []);

  useEffect(() => {
    if (!conversationId || !open) return;
    let stop = false;
    const load = async () => {
      const res = await fetch(`/api/chat/${conversationId}`);
      if (!res.ok || stop) return;
      const data = await res.json();
      setList(data.messages ?? []);
    };
    load();
    const id = setInterval(load, 4000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [conversationId, open]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [list, open]);

  async function startChat(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await fetch("/api/chat/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, locale, message: text || "Hello" }),
    });
    const data = await res.json();
    setConversationId(data.id);
    localStorage.setItem("nadon_chat_id", data.id);
    setText("");
  }

  async function send() {
    if (!conversationId || !text.trim()) return;
    const body = text;
    setText("");
    await fetch(`/api/chat/${conversationId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body, language: locale, sender: "VISITOR" }),
    });
    const res = await fetch(`/api/chat/${conversationId}`);
    const data = await res.json();
    setList(data.messages ?? []);
  }

  async function translateMsg(msg: ChatMsg) {
    if (translated[msg.id]) {
      setTranslated((prev) => {
        const next = { ...prev };
        delete next[msg.id];
        return next;
      });
      return;
    }
    const target = locale === "fr" ? "en" : "fr";
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: msg.body, from: msg.language || "en", to: target }),
    });
    const data = await res.json();
    setTranslated((prev) => ({ ...prev, [msg.id]: data.text || msg.body }));
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={
          isHome
            ? "fixed bottom-3 right-3 z-50 grid h-11 w-11 place-items-center rounded-full bg-navy text-cream shadow-xl ring-1 ring-white/20 md:bottom-5 md:right-5 md:h-12 md:w-12"
            : "fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-navy text-cream shadow-xl"
        }
        aria-label={t(messages, "chat.open")}
      >
        <MessageCircle />
      </button>
      {open ? (
        <div className="fixed bottom-24 right-5 z-50 flex h-[480px] w-[min(92vw,360px)] flex-col overflow-hidden rounded-3xl border border-line bg-navy-2 shadow-2xl">
          <div className="flex items-center justify-between bg-navy px-4 py-3 text-cream">
            <div>
              <p className="font-display text-lg">{t(messages, "chat.title")}</p>
              <p className="text-xs text-cream/70">{t(messages, "chat.offline")}</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
          {!conversationId ? (
            <form onSubmit={startChat} className="flex flex-1 flex-col gap-3 p-4">
              <p className="text-sm text-muted">{t(messages, "chat.intro")}</p>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t(messages, "chat.name")}
                className="rounded-xl border border-line px-3 py-2"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t(messages, "chat.phone")}
                className="rounded-xl border border-line px-3 py-2"
              />
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t(messages, "chat.placeholder")}
                className="min-h-24 rounded-xl border border-line px-3 py-2"
              />
              <button className="mt-auto rounded-full bg-navy py-3 font-semibold text-cream">
                {t(messages, "chat.start")}
              </button>
            </form>
          ) : (
            <>
              <div className="chat-scroll flex-1 space-y-3 overflow-y-auto p-4">
                {list.map((msg) => (
                  <div
                    key={msg.id}
                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                      msg.sender === "VISITOR"
                        ? "ml-auto bg-gold/15 text-ink"
                        : "border border-line bg-paper text-ink"
                    }`}
                  >
                    <p>{translated[msg.id] || msg.body}</p>
                    <button
                      onClick={() => translateMsg(msg)}
                      className="mt-1 text-[10px] uppercase tracking-wide opacity-70"
                    >
                      {translated[msg.id]
                        ? t(messages, "chat.showOriginal")
                        : t(messages, "chat.translate")}
                    </button>
                  </div>
                ))}
                <div ref={bottom} />
              </div>
              <div className="flex gap-2 border-t border-line p-3">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  placeholder={t(messages, "chat.placeholder")}
                  className="flex-1 rounded-full border border-line px-3 py-2 text-sm"
                />
                <button
                  onClick={send}
                  className="grid h-10 w-10 place-items-center rounded-full bg-navy text-cream"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      ) : null}
    </>
  );
}
