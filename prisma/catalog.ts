export const catalogCategories = [
  { slug: "bicycles", nameEn: "Bicycles", nameFr: "Vélos", sortOrder: 1 },
  { slug: "vehicles", nameEn: "Vehicles", nameFr: "Véhicules", sortOrder: 2 },
  { slug: "games", nameEn: "Games", nameFr: "Jeux", sortOrder: 3 },
  { slug: "music", nameEn: "Music and audio", nameFr: "Musique et audio", sortOrder: 4 },
  { slug: "computers", nameEn: "Computers", nameFr: "Ordinateurs", sortOrder: 5 },
  { slug: "machines", nameEn: "Machines and tools", nameFr: "Machines et outils", sortOrder: 6 },
  { slug: "power", nameEn: "Power and solar", nameFr: "Électricité et solaire", sortOrder: 7 },
  { slug: "home", nameEn: "Home goods", nameFr: "Maison", sortOrder: 8 },
] as const;

export type CatalogProduct = {
  slug: string;
  nameEn: string;
  nameFr: string;
  category: (typeof catalogCategories)[number]["slug"];
  imageUrl: string;
  typicalQty?: number;
  featured?: boolean;
  regularBuyers?: boolean;
};

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

export const catalogProducts: CatalogProduct[] = [
  { slug: "micro-compo", nameEn: "Micro compo", nameFr: "Micro chaîne", category: "music", imageUrl: img("photo-1545454675-3531b543be5d") },
  { slug: "mini-compo", nameEn: "Mini compo", nameFr: "Mini chaîne", category: "music", imageUrl: img("photo-1511379938547-c1f69419868d") },
  { slug: "keyboard-piano", nameEn: "Keyboard piano", nameFr: "Piano clavier", category: "music", imageUrl: img("photo-1520523839897-bd0b52f945a0") },
  { slug: "ps2-big", nameEn: "PS2 big", nameFr: "PS2 gros", category: "games", imageUrl: img("photo-1606144042614-b2417e99c4e3"), typicalQty: 69 },
  { slug: "ps2-slim", nameEn: "PS2 slim", nameFr: "PS2 slim", category: "games", imageUrl: img("photo-1493711662062-fa541adb3fc8"), typicalQty: 20 },
  { slug: "ps2-pad", nameEn: "PS2 pad", nameFr: "Manette PS2", category: "games", imageUrl: img("photo-1592840496694-26d015b324b5") },
  { slug: "ps3-big", nameEn: "PS3 big", nameFr: "PS3 gros", category: "games", imageUrl: img("photo-1486401899868-0e435ed85128") },
  { slug: "ps3-slim", nameEn: "PS3 slim", nameFr: "PS3 slim", category: "games", imageUrl: img("photo-1606144042614-b2417e99c4e3") },
  { slug: "ps3-pad", nameEn: "PS3 pad", nameFr: "Manette PS3", category: "games", imageUrl: img("photo-1592840496694-26d015b324b5") },
  { slug: "ps4-big", nameEn: "PS4 big", nameFr: "PS4 gros", category: "games", imageUrl: img("photo-1486401899868-0e435ed85128") },
  { slug: "ps4-slim", nameEn: "PS4 slim", nameFr: "PS4 slim", category: "games", imageUrl: img("photo-1493711662062-fa541adb3fc8"), featured: true },
  { slug: "ps4-pro", nameEn: "PS4 pro", nameFr: "PS4 Pro", category: "games", imageUrl: img("photo-1606144042614-b2417e99c4e3") },
  { slug: "ps4-pad", nameEn: "PS4 pad", nameFr: "Manette PS4", category: "games", imageUrl: img("photo-1592840496694-26d015b324b5") },
  { slug: "ps5-pad", nameEn: "PS5 pad", nameFr: "Manette PS5", category: "games", imageUrl: img("photo-1606144042614-b2417e99c4e3") },
  { slug: "xbox", nameEn: "Xbox", nameFr: "Xbox", category: "games", imageUrl: img("photo-1621259182978-fbf93132d53d") },
  { slug: "xbox-pad", nameEn: "Xbox pad", nameFr: "Manette Xbox", category: "games", imageUrl: img("photo-1592840496694-26d015b324b5") },
  { slug: "ds", nameEn: "DS", nameFr: "DS", category: "games", imageUrl: img("photo-1612287230202-1ff1d85d1bdf") },
  { slug: "guitar", nameEn: "Guitar", nameFr: "Guitare", category: "music", imageUrl: img("photo-1510915361894-db8b60106cb1") },
  { slug: "dvd-laptop", nameEn: "DVD laptop", nameFr: "PC portable avec DVD", category: "computers", imageUrl: img("photo-1496181133206-80ce9b88a853") },
  { slug: "laptop", nameEn: "Laptop", nameFr: "Ordinateur portable", category: "computers", imageUrl: img("photo-1517336714731-489689fd1ca8") },
  { slug: "solar", nameEn: "Solar", nameFr: "Solaire", category: "power", imageUrl: img("photo-1509391366360-2e959784a276") },
  { slug: "hoverboard", nameEn: "Hoverboard", nameFr: "Hoverboard", category: "vehicles", imageUrl: img("photo-1558618666-fcd25c85f82e") },
  { slug: "concrete-gen", nameEn: "Concrete gen", nameFr: "Groupe béton", category: "power", imageUrl: img("photo-1473341304170-971dccb5ac1e") },
  { slug: "generator", nameEn: "Generator", nameFr: "Groupe électrogène", category: "power", imageUrl: img("photo-1621905252507-b35492cc74b4"), featured: true },
  { slug: "knitting-machine", nameEn: "Knitting machine", nameFr: "Machine à tricoter", category: "machines", imageUrl: img("photo-1558618666-fcd25c85f82e"), typicalQty: 88, featured: true, regularBuyers: true },
  { slug: "boat-engine", nameEn: "Boat engine", nameFr: "Moteur de bateau", category: "machines", imageUrl: img("photo-1544551763-46a013bb70d5") },
  { slug: "bicycle", nameEn: "Bicycle", nameFr: "Vélo", category: "bicycles", imageUrl: img("photo-1485965120184-e7b60b01b6b1"), featured: true, regularBuyers: true },
  { slug: "folding-bicycle", nameEn: "Folding bicycle", nameFr: "Vélo pliant", category: "bicycles", imageUrl: img("photo-1532298229144-0ec0c57515c7"), typicalQty: 70, featured: true, regularBuyers: true },
  { slug: "electric-bicycle", nameEn: "Electric bicycles", nameFr: "Vélos électriques", category: "bicycles", imageUrl: img("photo-1571068316344-75bc76f77890") },
  { slug: "motorcycle", nameEn: "Motorcycle", nameFr: "Moto", category: "vehicles", imageUrl: img("photo-1558981806-ec527fa84c39"), featured: true },
  { slug: "hiace-bus", nameEn: "Hiace bus (all models)", nameFr: "Bus Hiace (tous modèles)", category: "vehicles", imageUrl: img("photo-1544620341-11cb2cd7c67d"), typicalQty: 2, featured: true },
  { slug: "suzuki-every", nameEn: "Suzuki Every", nameFr: "Suzuki Every", category: "vehicles", imageUrl: img("photo-1464219782431-47ba5276c831") },
  { slug: "cooker", nameEn: "Cooker", nameFr: "Cuisinière", category: "home", imageUrl: img("photo-1556911220-bff31c812dba") },
  { slug: "carton-of-drinks", nameEn: "Carton of drinks", nameFr: "Carton de boissons", category: "home", imageUrl: img("photo-1544145945-f90425340c7e") },
  { slug: "pedal", nameEn: "Pedal", nameFr: "Pédale", category: "machines", imageUrl: img("photo-1517677208171-0bd0500caf0b") },
  { slug: "gas", nameEn: "Gas", nameFr: "Gaz", category: "home", imageUrl: img("photo-1556910103-1c02745aae4d") },
  { slug: "tripod", nameEn: "Tripod", nameFr: "Trépied", category: "home", imageUrl: img("photo-1516035069371-29a1b244cc32") },
  { slug: "accordion-piano", nameEn: "Accordion piano", nameFr: "Accordéon", category: "music", imageUrl: img("photo-1511379938547-c1f69419868d") },
  { slug: "effect-processor", nameEn: "Effect processor", nameFr: "Processeur d’effets", category: "music", imageUrl: img("photo-1598488035139-bdbb2231ce04") },
  { slug: "ramming-machine", nameEn: "Ramming machine", nameFr: "Pilonneuse", category: "machines", imageUrl: img("photo-1581092918056-0c4c3acd3789") },
  { slug: "trombone", nameEn: "Trombone", nameFr: "Trombone", category: "music", imageUrl: img("photo-1511192336575-5a79af67a629") },
  { slug: "trumpet", nameEn: "Trumpet", nameFr: "Trompette", category: "music", imageUrl: img("photo-1511192336575-5a79af67a629") },
  { slug: "folding-chair", nameEn: "Folding chair", nameFr: "Chaise pliante", category: "home", imageUrl: img("photo-1503602642458-232111445657") },
  { slug: "mamacharlie", nameEn: "Mamacharlie", nameFr: "Mamacharlie", category: "bicycles", imageUrl: img("photo-1485965120184-e7b60b01b6b1"), typicalQty: 442, featured: true, regularBuyers: true },
  { slug: "adapter", nameEn: "Adapter", nameFr: "Adaptateur", category: "power", imageUrl: img("photo-1587829741301-dc798b83add3") },
  { slug: "wire", nameEn: "Wire", nameFr: "Câble", category: "power", imageUrl: img("photo-1558618666-fcd25c85f82e") },
  { slug: "water-pump", nameEn: "Water pump", nameFr: "Pompe à eau", category: "machines", imageUrl: img("photo-1581092918056-0c4c3acd3789") },
  { slug: "printer", nameEn: "Printer", nameFr: "Imprimante", category: "computers", imageUrl: img("photo-1612815154858-60aa4c59eaa6") },
  { slug: "welding-machine", nameEn: "Welding machine", nameFr: "Poste à souder", category: "machines", imageUrl: img("photo-1504328345606-18bbc8c9d7d1") },
  { slug: "scooter", nameEn: "Scooter", nameFr: "Scooter", category: "vehicles", imageUrl: img("photo-1558981403-c5f9899a28bc") },
  { slug: "sewing-machine", nameEn: "Sewing machine", nameFr: "Machine à coudre", category: "machines", imageUrl: img("photo-1517677208171-0bd0500caf0b"), typicalQty: 55, featured: true, regularBuyers: true },
  { slug: "amiki", nameEn: "Amiki", nameFr: "Amiki", category: "machines", imageUrl: img("photo-1544070784-3d785a3dc232"), regularBuyers: true },
  { slug: "luggage", nameEn: "Luggage", nameFr: "Bagages", category: "home", imageUrl: img("photo-1553531384-cc64ac80f931") },
];

export function catalogCopy(p: CatalogProduct) {
  return {
    summaryEn: `Used ${p.nameEn} from Japan, sold as a wholesale lot.`,
    summaryFr: `${p.nameFr} d’occasion du Japon, vendu en lot de gros.`,
    descriptionEn: `${p.nameEn} imported from Japan. Price is for the lot, not one piece. Call the office to confirm quantity, photos and the current price before you pay.`,
    descriptionFr: `${p.nameFr} importé du Japon. Le prix est pour le lot, pas pour une pièce. Appelez le bureau pour confirmer la quantité, les photos et le prix avant de payer.`,
  };
}
