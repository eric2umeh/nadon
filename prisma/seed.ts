import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash("NadonAdmin2026", 10);
  const staffHash = await bcrypt.hash("NadonStaff2026", 10);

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

  await prisma.setting.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      companyName: "Nadon",
      officePhone: "+234 803 000 0000",
      officeWhatsapp: "2348030000000",
      officeEmail: "office@nadonimportation.com",
      alertEmail: "office@nadonimportation.com",
      officeAddress: "Alaba International Market, Lagos, Nigeria",
      hours: "Monday – Saturday, 9:00am – 6:00pm",
      aboutEn:
        "Nadon brings used goods from Japan to Lagos. We load full containers every 3 to 4 months: bicycles, knitting and sewing machines, buses, game consoles and other goods that fill a container. Our main buyers are in Alaba International Market. People from Cotonou and other countries also buy from us.",
      aboutFr:
        "Nadon amène des marchandises d’occasion du Japon à Lagos. Nous chargeons des conteneurs complets tous les 3 à 4 mois : vélos, machines à tricoter et à coudre, bus, consoles de jeux et d’autres marchandises. Nos principaux acheteurs sont au marché Alaba. Des acheteurs de Cotonou et d’autres pays nous achètent aussi.",
    },
  });

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: "bicycles" },
      update: {},
      create: { slug: "bicycles", nameEn: "Bicycles", nameFr: "Vélos", sortOrder: 1 },
    }),
    prisma.category.upsert({
      where: { slug: "machines" },
      update: {},
      create: { slug: "machines", nameEn: "Machines", nameFr: "Machines", sortOrder: 2 },
    }),
    prisma.category.upsert({
      where: { slug: "vehicles" },
      update: {},
      create: { slug: "vehicles", nameEn: "Buses and cars", nameFr: "Bus et voitures", sortOrder: 3 },
    }),
    prisma.category.upsert({
      where: { slug: "games" },
      update: {},
      create: { slug: "games", nameEn: "Games and electronics", nameFr: "Jeux et électronique", sortOrder: 4 },
    }),
    prisma.category.upsert({
      where: { slug: "other" },
      update: {},
      create: { slug: "other", nameEn: "Other goods", nameFr: "Autres marchandises", sortOrder: 5 },
    }),
  ]);

  const cat = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  const products = [
    {
      slug: "mama-chari-bicycle",
      nameEn: "Mama Chari bicycle",
      nameFr: "Vélo Mama Chari",
      summaryEn: "Used Japan city bicycles. Our biggest and most regular product.",
      summaryFr: "Vélos de ville d’occasion du Japon. Notre produit le plus demandé.",
      descriptionEn:
        "Mama Chari bicycles from Japan, sold in bulk. Price is for the full quantity in the container, not one bicycle. Regular buyers in Alaba take these every trip.",
      descriptionFr:
        "Vélos Mama Chari du Japon, vendus en gros. Le prix est pour toute la quantité du conteneur, pas pour un seul vélo. Les acheteurs réguliers d’Alaba les prennent à chaque voyage.",
      categoryId: cat.bicycles,
      imageUrl:
        "https://images.unsplash.com/photo-1485965120184-e7b60b01b6b1?auto=format&fit=crop&w=1600&q=80",
      gallery: JSON.stringify([
        "https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80",
      ]),
      lotPrice: 15470000,
      typicalQty: 442,
      featured: true,
      regularBuyers: true,
      sortOrder: 1,
    },
    {
      slug: "folding-bicycle",
      nameEn: "Folding bicycle",
      nameFr: "Vélo pliant",
      summaryEn: "Used folding bicycles from Japan, sold as a full lot.",
      summaryFr: "Vélos pliants d’occasion du Japon, vendus en lot complet.",
      descriptionEn:
        "Folding bicycles packed in the container with the Mama Chari lots. Sold as a wholesale lot.",
      descriptionFr:
        "Vélos pliants chargés dans le conteneur avec les Mama Chari. Vendus en lot de gros.",
      categoryId: cat.bicycles,
      imageUrl:
        "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=1600&q=80",
      gallery: JSON.stringify([
        "https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?auto=format&fit=crop&w=1200&q=80",
      ]),
      lotPrice: 3150000,
      typicalQty: 70,
      featured: true,
      regularBuyers: true,
      sortOrder: 2,
    },
    {
      slug: "knitting-machine-iron",
      nameEn: "Knitting machine (iron)",
      nameFr: "Machine à tricoter (fer)",
      summaryEn: "Used knitting machines. Regular buyers take these every trip.",
      summaryFr: "Machines à tricoter d’occasion. Les acheteurs réguliers les prennent à chaque voyage.",
      descriptionEn:
        "Iron knitting machines from Japan. Sold as a full lot at wholesale price.",
      descriptionFr:
        "Machines à tricoter en fer du Japon. Vendues en lot complet au prix de gros.",
      categoryId: cat.machines,
      imageUrl:
        "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 7040000,
      typicalQty: 88,
      featured: true,
      regularBuyers: true,
      sortOrder: 3,
    },
    {
      slug: "sewing-machine-st-ng",
      nameEn: "Sewing machine ST NG",
      nameFr: "Machine à coudre ST NG",
      summaryEn: "Used sewing machines. Regular buyers in Alaba.",
      summaryFr: "Machines à coudre d’occasion. Acheteurs réguliers à Alaba.",
      descriptionEn: "ST NG sewing machines from Japan. Wholesale lot only.",
      descriptionFr: "Machines à coudre ST NG du Japon. Lot de gros uniquement.",
      categoryId: cat.machines,
      imageUrl:
        "https://images.unsplash.com/photo-1517677208171-0bd0500caf0b?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 1960000,
      typicalQty: 49,
      featured: true,
      regularBuyers: true,
      sortOrder: 4,
    },
    {
      slug: "sewing-machine-5000",
      nameEn: "Sewing machine 5000",
      nameFr: "Machine à coudre 5000",
      summaryEn: "Used sewing machine model 5000, sold in bulk.",
      summaryFr: "Machine à coudre modèle 5000, vendue en gros.",
      descriptionEn: "Sewing machine 5000 from Japan. Price is for the full quantity.",
      descriptionFr: "Machine à coudre 5000 du Japon. Le prix est pour toute la quantité.",
      categoryId: cat.machines,
      imageUrl:
        "https://images.unsplash.com/photo-1544070784-3d785a3dc232?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 240000,
      typicalQty: 4,
      featured: false,
      regularBuyers: true,
      sortOrder: 5,
    },
    {
      slug: "sewing-machine-6000",
      nameEn: "Sewing machine 6000",
      nameFr: "Machine à coudre 6000",
      summaryEn: "Used sewing machine model 6000.",
      summaryFr: "Machine à coudre modèle 6000 d’occasion.",
      descriptionEn: "Sewing machine 6000 from Japan. Wholesale only.",
      descriptionFr: "Machine à coudre 6000 du Japon. Gros uniquement.",
      categoryId: cat.machines,
      imageUrl:
        "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 85000,
      typicalQty: 1,
      featured: false,
      regularBuyers: false,
      sortOrder: 6,
    },
    {
      slug: "sewing-machine-9000",
      nameEn: "Sewing machine 9000",
      nameFr: "Machine à coudre 9000",
      summaryEn: "Used sewing machine model 9000.",
      summaryFr: "Machine à coudre modèle 9000 d’occasion.",
      descriptionEn: "Sewing machine 9000 from Japan. Wholesale only.",
      descriptionFr: "Machine à coudre 9000 du Japon. Gros uniquement.",
      categoryId: cat.machines,
      imageUrl:
        "https://images.unsplash.com/photo-1617036548914-a6b3e7ba39c0?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 120000,
      typicalQty: 1,
      featured: false,
      regularBuyers: false,
      sortOrder: 7,
    },
    {
      slug: "hiace-super-gl-2015",
      nameEn: "Hiace Super GL 2015",
      nameFr: "Hiace Super GL 2015",
      summaryEn: "Used Toyota Hiace Super GL TRH200 from Japan.",
      summaryFr: "Toyota Hiace Super GL TRH200 d’occasion du Japon.",
      descriptionEn:
        "Hiace Super GL TRH200-021, year 2015. Sold as one unit at wholesale import price. Call the office for papers, photos and the current price.",
      descriptionFr:
        "Hiace Super GL TRH200-021, année 2015. Vendue à l’unité au prix d’importation. Appelez le bureau pour les papiers, les photos et le prix actuel.",
      categoryId: cat.vehicles,
      imageUrl:
        "https://images.unsplash.com/photo-1544620341-11cb2cd7c67d?auto=format&fit=crop&w=1600&q=80",
      gallery: JSON.stringify([
        "https://images.unsplash.com/photo-1464219782431-47ba5276c831?auto=format&fit=crop&w=1200&q=80",
      ]),
      videoUrl: "",
      lotPrice: 12500000,
      typicalQty: 1,
      featured: true,
      regularBuyers: false,
      sortOrder: 8,
    },
    {
      slug: "hiace-super-gl-2012",
      nameEn: "Hiace Super GL 2012",
      nameFr: "Hiace Super GL 2012",
      summaryEn: "Used Toyota Hiace Super GL TRH200 from Japan.",
      summaryFr: "Toyota Hiace Super GL TRH200 d’occasion du Japon.",
      descriptionEn:
        "Hiace Super GL TRH200-021, year 2012. Sold as one unit. Call the office before you pay.",
      descriptionFr:
        "Hiace Super GL TRH200-021, année 2012. Vendue à l’unité. Appelez le bureau avant de payer.",
      categoryId: cat.vehicles,
      imageUrl:
        "https://images.unsplash.com/photo-1527786356903-6b3e41c0d1af?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 9800000,
      typicalQty: 1,
      featured: true,
      regularBuyers: false,
      sortOrder: 9,
    },
    {
      slug: "ps2-10000",
      nameEn: "PlayStation 2 (10,000 series)",
      nameFr: "PlayStation 2 (série 10 000)",
      summaryEn: "Used PS2 consoles, sold as a full lot.",
      summaryFr: "Consoles PS2 d’occasion, vendues en lot complet.",
      descriptionEn:
        "Used PlayStation 2 consoles from Japan. Price is for the whole quantity, not one console.",
      descriptionFr:
        "Consoles PlayStation 2 d’occasion du Japon. Le prix est pour toute la quantité, pas pour une console.",
      categoryId: cat.games,
      imageUrl:
        "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 1035000,
      typicalQty: 69,
      featured: false,
      regularBuyers: false,
      sortOrder: 10,
    },
    {
      slug: "ps2-70000",
      nameEn: "PlayStation 2 (70,000 series)",
      nameFr: "PlayStation 2 (série 70 000)",
      summaryEn: "Used PS2 slim consoles, sold as a full lot.",
      summaryFr: "Consoles PS2 slim d’occasion, vendues en lot complet.",
      descriptionEn: "Used PS2 70,000 series. Wholesale lot only.",
      descriptionFr: "PS2 série 70 000 d’occasion. Lot de gros uniquement.",
      categoryId: cat.games,
      imageUrl:
        "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 400000,
      typicalQty: 20,
      featured: false,
      regularBuyers: false,
      sortOrder: 11,
    },
    {
      slug: "controller-mix",
      nameEn: "Game controllers (mix)",
      nameFr: "Manettes de jeu (mix)",
      summaryEn: "Mixed used game controllers, sold as a full lot.",
      summaryFr: "Manettes de jeu d’occasion mélangées, vendues en lot.",
      descriptionEn: "Mixed controllers packed to fill the container. Price is for all pieces.",
      descriptionFr: "Manettes mélangées pour remplir le conteneur. Le prix est pour toutes les pièces.",
      categoryId: cat.games,
      imageUrl:
        "https://images.unsplash.com/photo-1592840496694-26d015b324b5?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 1330000,
      typicalQty: 266,
      featured: false,
      regularBuyers: false,
      sortOrder: 12,
    },
    {
      slug: "keyboard",
      nameEn: "Computer keyboards",
      nameFr: "Claviers d’ordinateur",
      summaryEn: "Used computer keyboards, sold as a full lot.",
      summaryFr: "Claviers d’ordinateur d’occasion, vendus en lot.",
      descriptionEn: "Used keyboards from Japan. Price is for the full quantity.",
      descriptionFr: "Claviers d’occasion du Japon. Le prix est pour toute la quantité.",
      categoryId: cat.games,
      imageUrl:
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 205000,
      typicalQty: 41,
      featured: false,
      regularBuyers: false,
      sortOrder: 13,
    },
    {
      slug: "diesel-pump-big",
      nameEn: "Big diesel pump",
      nameFr: "Grande pompe diesel",
      summaryEn: "Used diesel pump from Japan.",
      summaryFr: "Pompe diesel d’occasion du Japon.",
      descriptionEn: "One big diesel pump. Call the office for photos and price confirmation.",
      descriptionFr: "Une grande pompe diesel. Appelez le bureau pour les photos et le prix.",
      categoryId: cat.other,
      imageUrl:
        "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 450000,
      typicalQty: 1,
      featured: false,
      regularBuyers: false,
      sortOrder: 14,
    },
    {
      slug: "generator-13kva",
      nameEn: "Generator 13KVA",
      nameFr: "Générateur 13KVA",
      summaryEn: "Used 13KVA generator from Japan.",
      summaryFr: "Générateur 13KVA d’occasion du Japon.",
      descriptionEn: "One 13KVA generator. Call the office before you pay.",
      descriptionFr: "Un générateur 13KVA. Appelez le bureau avant de payer.",
      categoryId: cat.other,
      imageUrl:
        "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 1850000,
      typicalQty: 1,
      featured: false,
      regularBuyers: false,
      sortOrder: 15,
    },
    {
      slug: "gas-cooker",
      nameEn: "Gas cookers",
      nameFr: "Cuisinières à gaz",
      summaryEn: "Used gas cookers when space is left in the container.",
      summaryFr: "Cuisinières à gaz d’occasion quand il reste de la place dans le conteneur.",
      descriptionEn:
        "Gas cookers are added when there is space left in a container. Send a request if you want them on the next trip.",
      descriptionFr:
        "Les cuisinières à gaz sont ajoutées s’il reste de la place. Envoyez une demande si vous en voulez pour le prochain voyage.",
      categoryId: cat.other,
      imageUrl:
        "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1600&q=80",
      gallery: "[]",
      lotPrice: 0,
      typicalQty: 20,
      featured: false,
      regularBuyers: false,
      sortOrder: 16,
    },
  ];

  const createdProducts: Record<string, string> = {};
  for (const p of products) {
    const row = await prisma.product.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
    createdProducts[p.slug] = row.id;
    await prisma.stockItem.upsert({
      where: { productId: row.id },
      update: {},
      create: { productId: row.id, quantity: 0, location: "Warehouse, Alaba" },
    });
  }

  const container = await prisma.container.upsert({
    where: { code: "ND-JP-2026-03" },
    update: {},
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

  const items: { slug: string; quantity: number; lotPrice: number }[] = [
    { slug: "diesel-pump-big", quantity: 1, lotPrice: 450000 },
    { slug: "keyboard", quantity: 41, lotPrice: 205000 },
    { slug: "ps2-10000", quantity: 69, lotPrice: 1035000 },
    { slug: "ps2-70000", quantity: 20, lotPrice: 400000 },
    { slug: "knitting-machine-iron", quantity: 88, lotPrice: 7040000 },
    { slug: "sewing-machine-st-ng", quantity: 49, lotPrice: 1960000 },
    { slug: "sewing-machine-5000", quantity: 4, lotPrice: 240000 },
    { slug: "sewing-machine-6000", quantity: 1, lotPrice: 85000 },
    { slug: "sewing-machine-9000", quantity: 1, lotPrice: 120000 },
    { slug: "folding-bicycle", quantity: 70, lotPrice: 3150000 },
    { slug: "mama-chari-bicycle", quantity: 442, lotPrice: 15470000 },
    { slug: "controller-mix", quantity: 266, lotPrice: 1330000 },
    { slug: "hiace-super-gl-2015", quantity: 1, lotPrice: 12500000 },
    { slug: "hiace-super-gl-2012", quantity: 1, lotPrice: 9800000 },
    { slug: "generator-13kva", quantity: 1, lotPrice: 1850000 },
  ];

  for (const item of items) {
    const productId = createdProducts[item.slug];
    await prisma.containerItem.upsert({
      where: {
        containerId_productId: { containerId: container.id, productId },
      },
      update: { quantity: item.quantity, lotPrice: item.lotPrice },
      create: {
        containerId: container.id,
        productId,
        quantity: item.quantity,
        lotPrice: item.lotPrice,
      },
    });
  }

  const media = [
    {
      kind: "VIDEO",
      url: "https://videos.pexels.com/video-files/6169058/6169058-sd_640_360_25fps.mp4",
      captionEn: "Container being loaded at the port",
      captionFr: "Chargement du conteneur au port",
      page: "HOME",
      sortOrder: 1,
    },
    {
      kind: "VIDEO",
      url: "https://videos.pexels.com/video-files/7578552/7578552-sd_640_360_30fps.mp4",
      captionEn: "Goods arriving and offloaded from the container",
      captionFr: "Marchandises qui arrivent et sont déchargées du conteneur",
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
  }

  console.log("Seed done.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
