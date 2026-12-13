import { CONTAINER_STATUSES } from "@/lib/format";
import { saveContainer } from "../actions";

export function ContainerForm({
  container,
}: {
  container?: {
    id: string;
    code: string;
    titleEn: string;
    titleFr: string;
    status: string;
    origin: string;
    destination: string;
    loadDate: Date | null;
    shipDate: Date | null;
    arrivalDate: Date | null;
    notesEn: string;
    notesFr: string;
    coverImage: string;
    published: boolean;
  };
}) {
  const dateVal = (d?: Date | null) => (d ? d.toISOString().slice(0, 10) : "");
  return (
    <form action={saveContainer} className="grid max-w-3xl gap-4 rounded-3xl bg-navy-2 p-6">
      {container ? <input type="hidden" name="id" value={container.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          Container code
          <input name="code" required defaultValue={container?.code} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Status
          <select name="status" defaultValue={container?.status} className="mt-1 w-full rounded-xl border border-line px-3 py-3">
            {CONTAINER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="text-sm">
        Title (English)
        <input name="titleEn" required defaultValue={container?.titleEn} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Title (French)
        <input name="titleFr" required defaultValue={container?.titleFr} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          From
          <input name="origin" defaultValue={container?.origin ?? "Japan"} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          To
          <input name="destination" defaultValue={container?.destination ?? "Lagos, Nigeria"} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="text-sm">
          Load date
          <input type="date" name="loadDate" defaultValue={dateVal(container?.loadDate)} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Ship date
          <input type="date" name="shipDate" defaultValue={dateVal(container?.shipDate)} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Arrival date
          <input type="date" name="arrivalDate" defaultValue={dateVal(container?.arrivalDate)} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
      </div>
      <label className="text-sm">
        Photo link
        <input name="coverImage" defaultValue={container?.coverImage} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Note (English)
        <textarea name="notesEn" defaultValue={container?.notesEn} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Note (French)
        <textarea name="notesFr" defaultValue={container?.notesFr} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={container?.published ?? true} />
        Show on website
      </label>
      <button className="rounded-full bg-navy px-6 py-3 font-semibold text-cream">Save container</button>
    </form>
  );
}
