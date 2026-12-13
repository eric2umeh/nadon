import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ContainerForm } from "../ContainerForm";

export default async function NewContainerPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  return (
    <div>
      <h1 className="font-display mb-6 text-3xl text-ink">Add container</h1>
      <ContainerForm />
    </div>
  );
}
