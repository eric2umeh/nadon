"use client";

import { useState } from "react";
import { getMessages, t } from "@/lib/i18n";
import { useParams } from "next/navigation";

export default function WishPage() {
  const params = useParams<{ locale: string }>();
  const locale = params.locale || "en";
  const messages = getMessages(locale);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await fetch("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        phone: form.get("phone"),
        country: form.get("country"),
        product: form.get("product"),
        notes: form.get("notes"),
      }),
    });
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl text-ink">{t(messages, "wish.title")}</h1>
      <p className="mt-2 text-muted">{t(messages, "wish.text")}</p>
      {done ? (
        <p className="mt-8 rounded-2xl bg-navy-2 p-5">{t(messages, "wish.thanks")}</p>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-3xl border border-line bg-navy-2 p-6">
          <input required name="name" placeholder={t(messages, "request.name")} className="w-full rounded-xl border border-line px-3 py-3" />
          <input required name="phone" placeholder={t(messages, "request.phone")} className="w-full rounded-xl border border-line px-3 py-3" />
          <input name="country" placeholder={t(messages, "request.country")} className="w-full rounded-xl border border-line px-3 py-3" />
          <input required name="product" placeholder={t(messages, "wish.product")} className="w-full rounded-xl border border-line px-3 py-3" />
          <textarea name="notes" rows={4} placeholder={t(messages, "request.message")} className="w-full rounded-xl border border-line px-3 py-3" />
          <button className="w-full rounded-full bg-navy py-3 font-semibold text-cream">
            {t(messages, "wish.submit")}
          </button>
        </form>
      )}
    </div>
  );
}
