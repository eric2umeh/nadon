import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Photo approval — Nadon",
  robots: { index: false, follow: false },
};

type Shot = {
  src: string;
  title: string;
  verdict: "approve" | "hold" | "skip";
  note: string;
};

const products: Shot[] = [
  {
    src: "/media/approval/cutouts/generator-13ls-front-white.jpg",
    title: "Generator 13LS front",
    verdict: "approve",
    note: "ECOBASE 50Hz 200V. Best product shot in the set.",
  },
  {
    src: "/media/approval/cutouts/generator-13ls-side-white.jpg",
    title: "Generator 13LS side",
    verdict: "approve",
    note: "Same generator, 3/4 view. Use as a second gallery photo.",
  },
  {
    src: "/media/approval/cutouts/hiace-rear-white.jpg",
    title: "Hiace Super GL rear 3/4",
    verdict: "approve",
    note: "Best vehicle card. Full van on white.",
  },
  {
    src: "/media/approval/cutouts/golf-clubs-r9-white.jpg",
    title: "TaylorMade R9 clubs",
    verdict: "approve",
    note: "Cleanest golf shot. Blue bag with irons.",
  },
  {
    src: "/media/approval/cutouts/golf-bag-mizuno-white.jpg",
    title: "Mizuno golf bag",
    verdict: "hold",
    note: "Hood is cut at the top. A standing reshoot would be better.",
  },
  {
    src: "/media/approval/cutouts/golf-bag-red-white.jpg",
    title: "Red golf travel bag",
    verdict: "hold",
    note: "Small leftover of the plaid bag on the left.",
  },
  {
    src: "/media/approval/cutouts/sewing-cases-lot-white.jpg",
    title: "Sewing-machine cases (lot)",
    verdict: "approve",
    note: "Tight crop, not a cutout. Shows wholesale quantity.",
  },
];

const landing: Shot[] = [
  {
    src: "/media/approval/landing/container-packed-hiace.jpg",
    title: "Hiace packed in container",
    verdict: "approve",
    note: "Landing / about. Japan-to-Lagos story. Face not shown.",
  },
  {
    src: "/media/approval/landing/hiace-street.jpg",
    title: "Hiace on the street",
    verdict: "approve",
    note: "Vehicles category banner.",
  },
  {
    src: "/media/approval/landing/sewing-cases-stack.jpg",
    title: "Sewing cases in the yard",
    verdict: "approve",
    note: "Sewing category scene.",
  },
  {
    src: "/media/approval/landing/container-unload-bikes.jpg",
    title: "Unloading bikes",
    verdict: "hold",
    note: "Authentic, but faces and a shirtless worker. Ask before homepage use.",
  },
];

const verdictClass = {
  approve: "bg-emerald-50 text-emerald-800",
  hold: "bg-amber-50 text-amber-800",
  skip: "bg-rose-50 text-rose-800",
};

function Grid({ items }: { items: Shot[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((shot) => (
        <figure
          key={shot.src}
          className="overflow-hidden rounded-xl border border-line bg-white market-shadow"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shot.src}
            alt={shot.title}
            className="aspect-square w-full bg-white object-contain"
          />
          <figcaption className="space-y-2 p-3">
            <span
              className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold uppercase ${verdictClass[shot.verdict]}`}
            >
              {shot.verdict}
            </span>
            <p className="font-semibold text-ink">{shot.title}</p>
            <p className="text-sm text-muted">{shot.note}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export default async function PreviewPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login?next=/preview");
  if (!isAdmin(user)) redirect("/admin");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs font-bold uppercase tracking-widest text-navy">Staff only</p>
      <h1 className="mt-2 text-3xl font-bold text-ink">Photo approval</h1>
      <p className="mt-3 max-w-2xl text-muted">
        These shots are not live on the catalog yet. Reply in chat with which ones to upload.
        WhatsApp compressed every still to 768×1024 — original camera files will look sharper.
      </p>

      <h2 className="mt-10 mb-4 text-xl font-bold">Product cards</h2>
      <Grid items={products} />

      <h2 className="mt-10 mb-4 text-xl font-bold">Landing / how we import</h2>
      <Grid items={landing} />

      <div className="mt-10 rounded-xl border border-line bg-white p-5">
        <h2 className="text-lg font-bold">Need a better photo</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
          <li>
            <strong className="text-ink">Bicycles</strong> — floor pile has tangled spokes and a
            person. Need mama-chari and folding bikes standing, side view, no people.
          </li>
          <li>
            <strong className="text-ink">Hiace front 3/4</strong> — bumper and windscreen were cut
            off. Use the rear 3/4 cutout until a full front shot.
          </li>
          <li>
            <strong className="text-ink">Street sewing with people</strong> — not for product cards.
          </li>
        </ul>
      </div>
    </div>
  );
}
