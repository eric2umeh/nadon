import { redirect } from "next/navigation";
import { getSession, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteMedia, saveMedia } from "../actions";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const media = await prisma.media.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Photos and videos</h1>
      <p className="mt-2 text-muted">These show on the home page: loading and offloading the container.</p>
      <form action={saveMedia} className="mt-6 grid gap-3 rounded-3xl bg-navy-2 p-6 md:grid-cols-2">
        <select name="kind" className="rounded-xl border border-line px-3 py-3">
          <option value="IMAGE">Photo</option>
          <option value="VIDEO">Video</option>
        </select>
        <input name="url" required placeholder="Link to photo or video" className="rounded-xl border border-line px-3 py-3" />
        <input name="captionEn" placeholder="Caption English" className="rounded-xl border border-line px-3 py-3" />
        <input name="captionFr" placeholder="Caption French" className="rounded-xl border border-line px-3 py-3" />
        <input name="sortOrder" type="number" defaultValue={0} className="rounded-xl border border-line px-3 py-3" />
        <input type="hidden" name="page" value="HOME" />
        <button className="rounded-full bg-navy px-5 py-3 font-semibold text-cream">Add</button>
      </form>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {media.map((m) => (
          <figure key={m.id} className="overflow-hidden rounded-3xl bg-navy-2">
            {m.kind === "VIDEO" ? (
              <video src={m.url} controls className="h-64 w-full bg-navy object-contain" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.url} alt={m.captionEn} className="h-48 w-full object-cover" />
            )}
            <figcaption className="flex items-center justify-between p-4 text-sm">
              <span>{m.captionEn}</span>
              {isAdmin(user) ? (
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={m.id} />
                  <button className="text-red-700">Delete</button>
                </form>
              ) : null}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
