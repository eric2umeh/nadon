import { getMessages, localize, t } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { CallOffice } from "@/components/CallOffice";

export const dynamic = "force-dynamic";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl text-ink">{t(messages, "about.title")}</h1>
      <p className="mt-6 whitespace-pre-line text-lg leading-8 text-muted">
        {localize(locale, settings.aboutEn, settings.aboutFr)}
      </p>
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
