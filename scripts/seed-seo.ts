import { setStoreSeoSettings } from "../server/db";

const services = ["laptop repair", "laptop service", "computer repair", "laptop maintenance", "laptop upgrade", "laptop troubleshooting", "genuine laptop parts", "laptop diagnostics", "screen replacement", "battery replacement"];
const products = ["laptop charger", "laptop battery", "laptop screen", "laptop keyboard", "laptop hinge", "laptop ram", "ssd upgrade", "nvme ssd", "usb hub", "cooling fan"];
const brands = ["Dell", "HP", "Lenovo", "ASUS", "Acer", "MSI", "Apple MacBook", "Microsoft Surface", "ThinkPad", "IdeaPad"];
const locations = ["Bangladesh", "Feni", "Dhaka", "Chattogram", "Cumilla", "Noakhali", "Lakshmipur", "Sonagazi", "Daganbhuiyan", "online"];
const intents = ["price", "shop", "near me", "best", "original", "genuine", "affordable", "same day", "online", "service center"];

async function main() {
  const values: string[] = [];
  const seen = new Set<string>();
  for (const service of services) for (const product of products) for (const location of locations) {
    const phrase = `${service} ${product} ${location}`;
    if (!seen.has(phrase)) { seen.add(phrase); values.push(phrase); }
  }
  for (const brand of brands) for (const location of locations) for (const intent of intents) {
    const phrase = `${brand} laptop ${intent} ${location}`;
    if (!seen.has(phrase)) { seen.add(phrase); values.push(phrase); }
  }
  const keywords = values.slice(0, 500);
  if (keywords.length !== 500) throw new Error(`Expected 500 starter keywords, got ${keywords.length}`);
  await setStoreSeoSettings({
    seoTitle: "Zero Technology | Laptop Repair, Accessories & Genuine Parts",
    seoDescription: "Zero Technology provides laptop repair, genuine accessories, upgrades, batteries, chargers, storage, and certified service in Bangladesh.",
    seoKeywordsJson: JSON.stringify(keywords),
  });
  console.log(`Seeded ${keywords.length} SEO keywords.`);
}

main().then(() => process.exit(0)).catch(error => { console.error(error); process.exit(1); });
