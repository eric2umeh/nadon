import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { catalogCategories, catalogCopy, catalogProducts } from "./catalog";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const staffPassword = process.env.SEED_STAFF_PASSWORD;
  if (!adminPassword || !staffPassword) {
    throw new Error(
      "Set SEED_ADMIN_PASSWORD and SEED_STAFF_PASSWORD before seeding.",
    );
  }
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const staffHash = await bcrypt.hash(staffPassword, 10);
  
  await prisma.user.upsert({
    where: { email: "dike@nadonimportation.com" },
    update: {},
    create: {
      name: "Dike",
      email: "dike@nadonimportation.com",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "office@nadonimportation.com" },
    update: {},
    create: {
      name: "Office",
      email: "office@nadonimportation.com",
      passwordHash: staffHash,
      role: "STAFF",
    },
  });

  const aboutEn =
    "Nadon brings used goods from Japan to Lagos. We load full containers every 3 to 4 months: bicycles, vehicles, game consoles, music gear, sewing and knitting machines, generators and other goods that fill a container. Our main buyers are in Alaba International Market. People from Cotonou and other countries also buy from us.";
  const aboutFr =
    "Nadon amène des marchandises d’occasion du Japon à Lagos. Nous chargeons des conteneurs complets tous les 3 à 4 mois : vélos, véhicules, consoles de jeux, matériel de musique, machines à coudre et à tricoter, groupes électrogènes et d’autres marchandises. Nos principaux acheteurs sont au marché Alaba. Des acheteurs de Cotonou et d’autres pays nous achètent aussi.";

  await prisma.setting.upsert({
    where: { id: "main" },
    update: {
      aboutEn,
      aboutFr,
      officePhone: "+234 803 727 8040",
      officeWhatsapp: "2348037278040",
    },
    create: {
      id: "main",
      companyName: "Nadon",
      officePhone: "+234 803 727 8040",
      officeWhatsapp: "2348037278040",
      officeEmail: "office@nadonimportation.com",
      alertEmail: "office@nadonimportation.com",
      officeAddress: "Alaba International Market, Lagos, Nigeria",
      hours: "Monday – Saturday, 9:00am – 6:00pm",
      aboutEn,
      aboutFr,
    },
  });

  const keepCategorySlugs = catalogCategories.map((c) => c.slug);
  const categories = await Promise.all(
    catalogCategories.map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        update: { nameEn: c.nameEn, nameFr: c.nameFr, sortOrder: c.sortOrder },
        create: c,
      }),
    ),
  );
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  const createdProducts: Record<string, string> = {};
  for (const [index, p] of catalogProducts.entries()) {
    const copy = catalogCopy(p);
    const data = {
      slug: p.slug,
      nameEn: p.nameEn,
      nameFr: p.nameFr,
      ...copy,
      categoryId: cat[p.category],
      imageUrl: p.imageUrl,
      gallery: JSON.stringify(p.gallery ?? []),
      lotPrice: 0,
      typicalQty: p.typicalQty ?? 1,
      featured: Boolean(p.featured),
      regularBuyers: Boolean(p.regularBuyers),
      active: true,
      sortOrder: index + 1,
    };
    const row = await prisma.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: data,
    });
    createdProducts[p.slug] = row.id;
    await prisma.stockItem.upsert({
      where: { productId: row.id },
      update: {},
      create: {
        productId: row.id,
        quantity: p.typicalQty ?? 0,
        location: "Warehouse, Alaba",
      },
    });
  }

  const keepSlugs = catalogProducts.map((p) => p.slug);
  await prisma.product.updateMany({
    where: { slug: { notIn: keepSlugs } },
    data: { active: false },
  });

  const unusedCategories = await prisma.category.findMany({
    where: { slug: { notIn: keepCategorySlugs } },
    include: { products: { where: { active: true } } },
  });
  for (const category of unusedCategories) {
    if (category.products.length === 0) {
      await prisma.product.updateMany({
        where: { categoryId: category.id },
        data: { active: false },
      });
    }
  }
  // Hide leftover categories such as "Other goods" by moving inactive leftovers is enough
  // if the public site only lists categories that still have active products.
  // Keep unused category rows so old admin links do not break.

  const container = await prisma.container.upsert({
    where: { code: "ND-JP-2026-03" },
    update: {
      titleEn: "Japan container — current list",
      titleFr: "Conteneur Japon — liste actuelle",
    },
    create: {
      code: "ND-JP-2026-03",
      titleEn: "Japan container — current list",
      titleFr: "Conteneur Japon — liste actuelle",
      status: "AT_SEA",
      origin: "Japan",
      destination: "Lagos, Nigeria",
      loadDate: new Date("2026-11-20"),
      shipDate: new Date("2026-11-28"),
      arrivalDate: new Date("2026-12-28"),
      notesEn:
        "This is the current container list. Goods are sold as wholesale lots. Call the office to book your items.",
      notesFr:
        "Voici la liste actuelle du conteneur. Les marchandises sont vendues en lots de gros. Appelez le bureau pour réserver.",
      coverImage:
        "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1600&q=80",
      published: true,
    },
  });

  await prisma.containerItem.deleteMany({
    where: { containerId: container.id },
  });
  const containerSlugs = [
    "mamacharlie",
    "folding-bicycle",
    "bicycle",
    "knitting-machine",
    "sewing-machine",
    "amiki",
    "hiace-bus",
    "ps2-big",
    "ps2-slim",
    "ps2-pad",
    "generator",
  ];
  for (const slug of containerSlugs) {
    const product = catalogProducts.find((p) => p.slug === slug)!;
    await prisma.containerItem.create({
      data: {
        containerId: container.id,
        productId: createdProducts[slug],
        quantity: product.typicalQty ?? 1,
        lotPrice: 0,
      },
    });
  }

  const media = [
    {
      kind: "VIDEO",
      url: "/media/videos/offload-bikes.mp4",
      captionEn: "Bicycles being offloaded and lined up in the yard",
      captionFr: "Vélos déchargés et alignés dans la cour",
      page: "HOME",
      sortOrder: 1,
    },
    {
      kind: "VIDEO",
      url: "/media/videos/yard-goods.mp4",
      captionEn: "Goods in the yard after they arrive",
      captionFr: "Marchandises dans la cour après leur arrivée",
      page: "HOME",
      sortOrder: 2,
    },
    {
      kind: "IMAGE",
      url: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1600&q=80",
      captionEn: "Containers on the ship from Japan",
      captionFr: "Conteneurs sur le navire depuis le Japon",
      page: "HOME",
      sortOrder: 3,
    },
    {
      kind: "IMAGE",
      url: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1600&q=80",
      captionEn: "Warehouse after offloading",
      captionFr: "Entrepôt après déchargement",
      page: "HOME",
      sortOrder: 4,
    },
    {
      kind: "IMAGE",
      url: "https://images.unsplash.com/photo-1494412571726-1a9d8a7c21b0?auto=format&fit=crop&w=1600&q=80",
      captionEn: "Port loading area",
      captionFr: "Zone de chargement du port",
      page: "HOME",
      sortOrder: 5,
    },
    {
      kind: "IMAGE",
      url: "https://images.unsplash.com/photo-1592838064575-70ed8f0c17f0?auto=format&fit=crop&w=1600&q=80",
      captionEn: "Container crane at work",
      captionFr: "Grue de conteneur au travail",
      page: "HOME",
      sortOrder: 6,
    },
  ];

  const existingMedia = await prisma.media.count();
  if (existingMedia === 0) {
    await prisma.media.createMany({ data: media });
  } else {
    for (const item of media.filter((row) => row.kind === "VIDEO")) {
      await prisma.media.updateMany({
        where: { page: "HOME", kind: "VIDEO", sortOrder: item.sortOrder },
        data: {
          url: item.url,
          captionEn: item.captionEn,
          captionFr: item.captionFr,
        },
      });
    }
  }

  console.log(`Seed done. ${catalogProducts.length} products.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
