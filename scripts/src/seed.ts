import { db, productsTable } from "@workspace/db";

const sampleProducts = [
  {
    name: "ProEdit Mobile Suite",
    description: "A powerful all-in-one mobile video and photo editing suite with 200+ effects, filters, and AI-enhanced tools. Create stunning content directly on your phone.",
    price: "29.99",
    category: "Media Editing",
    imageUrl: null,
    isActive: true,
  },
  {
    name: "SecureVault Pro",
    description: "Military-grade password manager and encrypted vault for mobile. Store credentials, secure notes, and sensitive files with biometric authentication.",
    price: "14.99",
    category: "Security",
    imageUrl: null,
    isActive: true,
  },
  {
    name: "GameBoss: Strategy Pack",
    description: "Unlock the ultimate strategy game bundle with 5 premium games including RealmsWar, SpaceCommander, and CityBuilder Pro. Hours of gameplay guaranteed.",
    price: "19.99",
    category: "Games",
    imageUrl: null,
    isActive: true,
  },
  {
    name: "AI Writer Assistant",
    description: "Your personal AI-powered writing assistant for mobile. Generate essays, emails, stories and more. Supports 30+ languages with advanced grammar correction.",
    price: "9.99",
    category: "Productivity",
    imageUrl: null,
    isActive: true,
  },
  {
    name: "FitTrack Elite",
    description: "Advanced fitness and health tracking app with personalized workout plans, nutrition tracking, and real-time coaching from certified trainers.",
    price: "24.99",
    category: "Health & Fitness",
    imageUrl: null,
    isActive: true,
  },
  {
    name: "MindMap Pro Mobile",
    description: "Professional mind mapping and brainstorming tool for mobile. Create complex diagrams, flowcharts, and organizational charts with cloud sync.",
    price: "17.99",
    category: "Productivity",
    imageUrl: null,
    isActive: true,
  },
];

const existing = await db.select().from(productsTable);
if (existing.length === 0) {
  await db.insert(productsTable).values(sampleProducts);
  console.log("Seeded", sampleProducts.length, "products");
} else {
  console.log("Products already seeded, skipping");
}
process.exit(0);
