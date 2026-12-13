import { prisma } from "./prisma";

export async function getSettings() {
  const existing = await prisma.setting.findUnique({ where: { id: "main" } });
  if (existing) return existing;
  return prisma.setting.create({
    data: {
      id: "main",
      aboutEn:
        "Nadon brings used goods from Japan to Lagos. Full containers every 3 to 4 months.",
      aboutFr:
        "Nadon amène des marchandises d’occasion du Japon à Lagos. Conteneurs complets tous les 3 à 4 mois.",
    },
  });
}
