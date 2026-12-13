"use client";

import { useMemo, useState } from "react";
import { localePath, t, type Messages } from "@/lib/i18n";
import Link from "next/link";

type Product = {
  id: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  typicalQty: number;
};

export function RequestForm({
  locale,
  messages,
  products,
  preset,
}: {
  locale: string;
  messages: Messages;
  products: Product[];
  preset?: string;
}) {
  const [selected, setSelected] = useState<Record<string, number>>(() => {
    if (!preset) return {};
    const p = products.find((x) => x.slug === preset);
    return p ? { [p.id]: p.typicalQty } : {};
  });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [code, setCode] = useState("");

  const chosen = useMemo(
    () => products.filter((p) => selected[p.id] > 0),
    [products, selected],
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const items = chosen.map((p) => ({ productId: p.id, quantity: Number(selected[p.id]) }));
    if (items.length === 0) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        buyerName: form.get("buyerName"),
        phone: form.get("phone"),
        email: form.get("email"),
        country: form.get("country"),
        city: form.get("city"),
        pickup: form.get("pickup"),
        message: form.get("message"),
        language: locale,
        items,
      }),
    });
    if (!res.ok) {
      setStatus("error");
      return;
    }
    const data = await res.json();
    setCode(data.trackingCode);
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="rounded-3xl border border-line bg-navy-2 p-8">
        <h2 className="font-display text-3xl text-ink">{t(messages, "request.doneTitle")}</h2>
        <p className="mt-3 text-muted">{t(messages, "request.doneText")}</p>
        <p className="mt-6 text-xs uppercase tracking-wide text-muted">{t(messages, "request.code")}</p>
        <p className="font-display text-4xl text-ink">{code}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={localePath(locale, `/track?code=${code}`)}
            className="rounded-full bg-navy px-5 py-3 font-semibold text-cream"
          >
            {t(messages, "nav.track")}
          </Link>
          <button
            onClick={() => {
              setStatus("idle");
              setCode("");
            }}
            className="rounded-full border border-line px-5 py-3"
          >
            {t(messages, "request.another")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4 rounded-3xl border border-line bg-navy-2 p-6">
        <label className="block text-sm">
          {t(messages, "request.name")}
          <input required name="buyerName" className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="block text-sm">
          {t(messages, "request.phone")}
          <input required name="phone" className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="block text-sm">
          {t(messages, "request.email")}
          <input name="email" type="email" className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            {t(messages, "request.country")}
            <input required name="country" defaultValue="Nigeria" className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
          </label>
          <label className="block text-sm">
            {t(messages, "request.city")}
            <input name="city" className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
          </label>
        </div>
        <label className="block text-sm">
          {t(messages, "request.pickup")}
          <select name="pickup" className="mt-1 w-full rounded-xl border border-line px-3 py-3">
            <option value="ALABA">{t(messages, "request.alaba")}</option>
            <option value="COTONOU">{t(messages, "request.cotonou")}</option>
            <option value="OTHER">{t(messages, "request.other")}</option>
          </select>
        </label>
        <label className="block text-sm">
          {t(messages, "request.message")}
          <textarea name="message" rows={4} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
      </div>

      <div className="rounded-3xl border border-line bg-navy-2 p-6">
        <h2 className="font-display text-2xl text-ink">{t(messages, "request.items")}</h2>
        <div className="mt-4 max-h-[480px] space-y-3 overflow-y-auto pr-1">
          {products.map((p) => {
            const on = selected[p.id] > 0;
            return (
              <label
                key={p.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3 py-3 ${
                  on ? "border-navy bg-navy-2" : "border-line"
                }`}
              >
                <span>
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={Boolean(on)}
                    onChange={(e) =>
                      setSelected((prev) => ({
                        ...prev,
                        [p.id]: e.target.checked ? p.typicalQty : 0,
                      }))
                    }
                  />
                  {locale === "fr" ? p.nameFr : p.nameEn}
                </span>
                {on ? (
                  <input
                    type="number"
                    min={1}
                    value={selected[p.id]}
                    onChange={(e) =>
                      setSelected((prev) => ({ ...prev, [p.id]: Number(e.target.value) }))
                    }
                    className="w-20 rounded-lg border border-line px-2 py-1"
                  />
                ) : null}
              </label>
            );
          })}
        </div>
        {status === "error" ? (
          <p className="mt-4 text-sm text-red-700">{t(messages, "request.error")}</p>
        ) : null}
        <button
          disabled={status === "sending"}
          className="mt-6 w-full rounded-full bg-navy py-3 font-semibold text-cream"
        >
          {status === "sending" ? t(messages, "request.sending") : t(messages, "request.submit")}
        </button>
      </div>
    </form>
  );
}
