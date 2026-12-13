"use client";

import { useEffect, useState } from "react";

type Msg = { id: string; sender: string; body: string; language: string; createdAt: string };

export function ChatReply({ id }: { id: string }) {
  const [list, setList] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState<Record<string, string>>({});

  async function load() {
    const res = await fetch(`/api/chat/${id}`);
    const data = await res.json();
    setList(data.messages ?? []);
  }

  useEffect(() => {
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [id]);

  async function send() {
    if (!text.trim()) return;
    await fetch(`/api/chat/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text, sender: "STAFF", language: "en" }),
    });
    setText("");
    load();
  }

  async function translate(msg: Msg) {
    const to = msg.language === "fr" ? "en" : "fr";
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: msg.body, from: msg.language || "en", to }),
    });
    const data = await res.json();
    setTranslated((p) => ({ ...p, [msg.id]: data.text }));
  }

  return (
    <div className="rounded-3xl bg-navy-2 p-4">
      <div className="chat-scroll h-[420px] space-y-3 overflow-y-auto">
        {list.map((msg) => (
          <div
            key={msg.id}
            className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
              msg.sender === "STAFF" ? "ml-auto bg-navy text-cream" : "bg-navy-2"
            }`}
          >
            <p>{translated[msg.id] || msg.body}</p>
            <button onClick={() => translate(msg)} className="mt-1 text-[10px] uppercase opacity-70">
              Translate
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          className="flex-1 rounded-full border border-line px-4 py-2"
          placeholder="Reply to buyer"
        />
        <button onClick={send} className="rounded-full bg-navy px-5 py-2 font-semibold text-cream">
          Send
        </button>
      </div>
    </div>
  );
}
