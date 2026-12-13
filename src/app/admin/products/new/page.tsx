import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "../ProductForm";

export default async function NewProductPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <h1 className="font-display mb-6 text-3xl text-ink">Add goods</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
