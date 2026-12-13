"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession, getSession, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireUser() {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  return user;
}

async function requireAdmin() {
  const user = await requireUser();
  if (!isAdmin(user)) redirect("/admin");
  return user;
}

export async function logoutAction() {
  await clearSession();
  redirect("/admin/login");
}

export async function saveProduct(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  const data = {
    slug: String(formData.get("slug")),
    nameEn: String(formData.get("nameEn")),
    nameFr: String(formData.get("nameFr")),
    summaryEn: String(formData.get("summaryEn") || ""),
    summaryFr: String(formData.get("summaryFr") || ""),
    descriptionEn: String(formData.get("descriptionEn") || ""),
    descriptionFr: String(formData.get("descriptionFr") || ""),
    categoryId: String(formData.get("categoryId")),
    imageUrl: String(formData.get("imageUrl") || ""),
    videoUrl: String(formData.get("videoUrl") || ""),
    lotPrice: Number(formData.get("lotPrice") || 0),
    typicalQty: Number(formData.get("typicalQty") || 1),
    featured: formData.get("featured") === "on",
    regularBuyers: formData.get("regularBuyers") === "on",
    active: formData.get("active") === "on",
    sortOrder: Number(formData.get("sortOrder") || 0),
  };
  if (id) {
    await prisma.product.update({ where: { id }, data });
  } else {
    const product = await prisma.product.create({ data });
    await prisma.stockItem.create({ data: { productId: product.id, quantity: 0 } });
  }
  revalidatePath("/admin/products");
  revalidatePath("/en/goods");
  redirect("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
}

export async function saveContainer(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") || "");
  const data = {
    code: String(formData.get("code")),
    titleEn: String(formData.get("titleEn")),
    titleFr: String(formData.get("titleFr")),
    status: String(formData.get("status") || "PLANNING"),
    origin: String(formData.get("origin") || "Japan"),
    destination: String(formData.get("destination") || "Lagos, Nigeria"),
    loadDate: formData.get("loadDate") ? new Date(String(formData.get("loadDate"))) : null,
    shipDate: formData.get("shipDate") ? new Date(String(formData.get("shipDate"))) : null,
    arrivalDate: formData.get("arrivalDate") ? new Date(String(formData.get("arrivalDate"))) : null,
    notesEn: String(formData.get("notesEn") || ""),
    notesFr: String(formData.get("notesFr") || ""),
    coverImage: String(formData.get("coverImage") || ""),
    published: formData.get("published") === "on",
  };
  if (id) await prisma.container.update({ where: { id }, data });
  else await prisma.container.create({ data });
  revalidatePath("/admin/containers");
  redirect("/admin/containers");
}

export async function saveContainerItem(formData: FormData) {
  await requireUser();
  const containerId = String(formData.get("containerId"));
  await prisma.containerItem.upsert({
    where: {
      containerId_productId: {
        containerId,
        productId: String(formData.get("productId")),
      },
    },
    update: {
      quantity: Number(formData.get("quantity") || 0),
      lotPrice: Number(formData.get("lotPrice") || 0),
    },
    create: {
      containerId,
      productId: String(formData.get("productId")),
      quantity: Number(formData.get("quantity") || 0),
      lotPrice: Number(formData.get("lotPrice") || 0),
    },
  });
  revalidatePath(`/admin/containers/${containerId}`);
}

export async function deleteContainerItem(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id"));
  const containerId = String(formData.get("containerId"));
  await prisma.containerItem.delete({ where: { id } });
  revalidatePath(`/admin/containers/${containerId}`);
}

export async function updateStock(formData: FormData) {
  await requireUser();
  const productId = String(formData.get("productId"));
  await prisma.stockItem.upsert({
    where: { productId },
    update: {
      quantity: Number(formData.get("quantity") || 0),
      location: String(formData.get("location") || "Warehouse, Alaba"),
      notes: String(formData.get("notes") || ""),
    },
    create: {
      productId,
      quantity: Number(formData.get("quantity") || 0),
      location: String(formData.get("location") || "Warehouse, Alaba"),
      notes: String(formData.get("notes") || ""),
    },
  });
  revalidatePath("/admin/stock");
}

export async function updateEnquiry(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  const markedCall = formData.get("called") === "on";
  await prisma.enquiry.update({
    where: { id },
    data: {
      status,
      depositAmount: Number(formData.get("depositAmount") || 0),
      totalAmount: Number(formData.get("totalAmount") || 0),
      paidAmount: Number(formData.get("paidAmount") || 0),
      staffNote: String(formData.get("staffNote") || ""),
      lastCallAt: markedCall ? new Date() : undefined,
    },
  });
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
}

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  await prisma.setting.upsert({
    where: { id: "main" },
    update: {
      companyName: String(formData.get("companyName")),
      officePhone: String(formData.get("officePhone")),
      officeWhatsapp: String(formData.get("officeWhatsapp")),
      officeEmail: String(formData.get("officeEmail")),
      alertEmail: String(formData.get("alertEmail")),
      officeAddress: String(formData.get("officeAddress")),
      hours: String(formData.get("hours")),
      aboutEn: String(formData.get("aboutEn") || ""),
      aboutFr: String(formData.get("aboutFr") || ""),
    },
    create: { id: "main" },
  });
  revalidatePath("/admin/settings");
}

export async function saveMedia(formData: FormData) {
  await requireUser();
  await prisma.media.create({
    data: {
      kind: String(formData.get("kind") || "IMAGE"),
      url: String(formData.get("url")),
      captionEn: String(formData.get("captionEn") || ""),
      captionFr: String(formData.get("captionFr") || ""),
      page: String(formData.get("page") || "HOME"),
      sortOrder: Number(formData.get("sortOrder") || 0),
    },
  });
  revalidatePath("/admin/media");
}

export async function deleteMedia(formData: FormData) {
  await requireAdmin();
  await prisma.media.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/admin/media");
}

export async function saveStaff(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const password = String(formData.get("password") || "");
  const data: {
    name: string;
    email: string;
    role: string;
    active: boolean;
    passwordHash?: string;
  } = {
    name: String(formData.get("name")),
    email: String(formData.get("email")).toLowerCase(),
    role: String(formData.get("role") || "STAFF"),
    active: formData.get("active") === "on",
  };
  if (password) data.passwordHash = await bcrypt.hash(password, 10);
  if (id) {
    if (!password) delete data.passwordHash;
    await prisma.user.update({ where: { id }, data });
  } else {
    if (!data.passwordHash) throw new Error("Password required");
    await prisma.user.create({ data: { ...data, passwordHash: data.passwordHash } });
  }
  revalidatePath("/admin/staff");
}

export async function closeChat(formData: FormData) {
  await requireUser();
  await prisma.chatConversation.update({
    where: { id: String(formData.get("id")) },
    data: { status: "CLOSED" },
  });
  revalidatePath("/admin/chat");
}
