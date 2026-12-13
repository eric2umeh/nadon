import { saveProduct } from "../actions";

type Product = {
  id?: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  summaryEn: string;
  summaryFr: string;
  descriptionEn: string;
  descriptionFr: string;
  categoryId: string;
  imageUrl: string;
  videoUrl: string;
  lotPrice: number;
  typicalQty: number;
  featured: boolean;
  regularBuyers: boolean;
  active: boolean;
  sortOrder: number;
};

export function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: { id: string; nameEn: string }[];
}) {
  return (
    <form action={saveProduct} className="grid max-w-3xl gap-4 rounded-3xl bg-navy-2 p-6">
      <input type="hidden" name="id" defaultValue={product?.id} />
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm">
          Name (English)
          <input name="nameEn" required defaultValue={product?.nameEn} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Name (French)
          <input name="nameFr" required defaultValue={product?.nameFr} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
      </div>
      <label className="text-sm">
        Web address name (slug)
        <input name="slug" required defaultValue={product?.slug} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Category
        <select name="categoryId" defaultValue={product?.categoryId} className="mt-1 w-full rounded-xl border border-line px-3 py-3">
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameEn}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Short text (English)
        <textarea name="summaryEn" defaultValue={product?.summaryEn} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Short text (French)
        <textarea name="summaryFr" defaultValue={product?.summaryFr} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Full text (English)
        <textarea name="descriptionEn" rows={4} defaultValue={product?.descriptionEn} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Full text (French)
        <textarea name="descriptionFr" rows={4} defaultValue={product?.descriptionFr} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Photo link
        <input name="imageUrl" defaultValue={product?.imageUrl} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <label className="text-sm">
        Video link (optional)
        <input name="videoUrl" defaultValue={product?.videoUrl} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
      </label>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="text-sm">
          Lot price (Naira)
          <input type="number" name="lotPrice" defaultValue={product?.lotPrice ?? 0} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Usual quantity
          <input type="number" name="typicalQty" defaultValue={product?.typicalQty ?? 1} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
        <label className="text-sm">
          Order on the list
          <input type="number" name="sortOrder" defaultValue={product?.sortOrder ?? 0} className="mt-1 w-full rounded-xl border border-line px-3 py-3" />
        </label>
      </div>
      <div className="flex flex-wrap gap-5 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={product?.featured} /> Show on home
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="regularBuyers" defaultChecked={product?.regularBuyers} /> Regular buyers take this
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> On website
        </label>
      </div>
      <button className="rounded-full bg-navy px-6 py-3 font-semibold text-cream">Save</button>
    </form>
  );
}
