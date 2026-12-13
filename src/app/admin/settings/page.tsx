import { redirect } from "next/navigation";
import { getSession, isAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { saveSettings } from "../actions";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  if (!isAdmin(user)) redirect("/admin");
  const s = await getSettings();

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Office details</h1>
      <form action={saveSettings} className="mt-6 grid max-w-2xl gap-4 rounded-3xl bg-navy-2 p-6">
        <label className="text-sm">
          Company name
          <input name="companyName" defaultValue={s.companyName} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Office phone
          <input name="officePhone" defaultValue={s.officePhone} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          WhatsApp number (with country code, no +)
          <input name="officeWhatsapp" defaultValue={s.officeWhatsapp} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Office email
          <input name="officeEmail" defaultValue={s.officeEmail} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Email for chat and request alerts
          <input name="alertEmail" defaultValue={s.alertEmail} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Address
          <input name="officeAddress" defaultValue={s.officeAddress} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Hours
          <input name="hours" defaultValue={s.hours} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          About (English)
          <textarea name="aboutEn" rows={4} defaultValue={s.aboutEn} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          About (French)
          <textarea name="aboutFr" rows={4} defaultValue={s.aboutFr} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <button className="rounded-full bg-navy px-6 py-3 font-semibold text-cream">Save</button>
      </form>
    </div>
  );
}
