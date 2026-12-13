import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { CallOffice } from "@/components/CallOffice";
import { getMessages, t } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { telHref, waHref } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl text-ink">{t(messages, "contact.title")}</h1>
      <p className="mt-2 max-w-xl text-muted">{t(messages, "contact.text")}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <a href={telHref(settings.officePhone)} className="rounded-3xl border border-line bg-navy-2 p-6">
          <Phone className="h-5 w-5 text-gold" />
          <p className="mt-3 text-xs uppercase tracking-wide text-muted">{t(messages, "contact.phone")}</p>
          <p className="font-display text-2xl text-ink">{settings.officePhone}</p>
        </a>
        <a
          href={waHref(settings.officeWhatsapp)}
          className="rounded-3xl border border-line bg-navy-2 p-6"
        >
          <Phone className="h-5 w-5 text-gold" />
          <p className="mt-3 text-xs uppercase tracking-wide text-muted">{t(messages, "contact.whatsapp")}</p>
          <p className="font-display text-2xl text-ink">WhatsApp</p>
        </a>
        <a href={`mailto:${settings.officeEmail}`} className="rounded-3xl border border-line bg-navy-2 p-6">
          <Mail className="h-5 w-5 text-gold" />
          <p className="mt-3 text-xs uppercase tracking-wide text-muted">{t(messages, "contact.email")}</p>
          <p className="mt-1 text-ink">{settings.officeEmail}</p>
        </a>
        <div className="rounded-3xl border border-line bg-navy-2 p-6">
          <MapPin className="h-5 w-5 text-gold" />
          <p className="mt-3 text-xs uppercase tracking-wide text-muted">{t(messages, "contact.address")}</p>
          <p className="mt-1 text-ink">{settings.officeAddress}</p>
        </div>
        <div className="rounded-3xl border border-line bg-navy-2 p-6 sm:col-span-2">
          <Clock className="h-5 w-5 text-gold" />
          <p className="mt-3 text-xs uppercase tracking-wide text-muted">{t(messages, "contact.hours")}</p>
          <p className="mt-1 text-ink">{settings.hours}</p>
        </div>
      </div>
      <div className="mt-10">
        <CallOffice
          phone={settings.officePhone}
          whatsapp={settings.officeWhatsapp}
          callLabel={t(messages, "hero.ctaCall")}
        />
      </div>
    </div>
  );
}
