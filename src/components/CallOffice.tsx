import { Phone, MessageCircle } from "lucide-react";
import { telHref, waHref } from "@/lib/format";

export function CallOffice({
  phone,
  whatsapp,
  callLabel,
  compact = false,
}: {
  phone: string;
  whatsapp: string;
  callLabel: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        <a
          href={telHref(phone)}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-navy"
        >
          <Phone className="h-4 w-4" />
          {callLabel}
        </a>
        <a
          href={waHref(whatsapp, "Hello, I want to ask about goods from Nadon.")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-navy-2 px-4 py-2 text-sm font-semibold text-ink"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    );
  }

  return (
    <section className="rounded-3xl bg-navy px-6 py-8 text-cream md:px-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Office first</p>
      <h2 className="mt-2 max-w-2xl text-2xl font-black md:text-3xl">
        Please call the office before you send any money.
      </h2>
      <p className="mt-3 max-w-2xl text-cream/80">
        We confirm your items and the deposit on the phone. Do not pay until you have spoken with us.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={telHref(phone)}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 font-semibold text-navy"
        >
          <Phone className="h-4 w-4" />
          {callLabel}: {phone}
        </a>
        <a
          href={waHref(whatsapp, "Hello, I want to ask about goods from Nadon.")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-5 py-3 font-semibold text-cream"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </section>
  );
}
