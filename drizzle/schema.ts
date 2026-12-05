import { int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 40 }),
  deliveryAddressesJson: text("deliveryAddressesJson"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const personalCategories = mysqlTable("personal_categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull().unique(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  description: text("description"),
  parentId: int("parentId"),
  imageUrl: text("imageUrl"),
  imageKey: varchar("imageKey", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PersonalCategory = typeof personalCategories.$inferSelect;
export type InsertPersonalCategory = typeof personalCategories.$inferInsert;

export const personalProducts = mysqlTable("personal_products", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  titleBn: varchar("titleBn", { length: 255 }),
  titlePl: varchar("titlePl", { length: 255 }),
  handle: varchar("handle", { length: 180 }).notNull().unique(),
  description: text("description"),
  descriptionBn: text("descriptionBn"),
  descriptionPl: text("descriptionPl"),
  detailsJson: text("detailsJson"),
  brand: varchar("brand", { length: 120 }),
  sku: varchar("sku", { length: 120 }),
  barcode: varchar("barcode", { length: 120 }),
  priceCents: int("priceCents").default(0).notNull(),
  priceUsdCents: int("priceUsdCents"),
  priceBdtCents: int("priceBdtCents"),
  discountCents: int("discountCents").default(0).notNull(),
  currency: varchar("currency", { length: 3 }).default("BTD").notNull(),
  saleType: varchar("saleType", { length: 16 }),
  saleValue: int("saleValue"),
  saleStartsAt: timestamp("saleStartsAt"),
  saleEndsAt: timestamp("saleEndsAt"),
  imageUrl: text("imageUrl"),
  galleryJson: text("galleryJson"),
  categoryId: int("categoryId"),
  specificationsJson: text("specificationsJson"),
  variantsJson: text("variantsJson"),
  sizesJson: text("sizesJson"),
  colorsJson: text("colorsJson"),
  variantInventoryJson: text("variantInventoryJson"),
  ratingBps: int("ratingBps").default(0).notNull(),
  seoTitle: varchar("seoTitle", { length: 180 }),
  seoDescription: varchar("seoDescription", { length: 320 }),
  seoKeywords: text("seoKeywords"),
  inventory: int("inventory").default(0).notNull(),
  available: int("available").default(1).notNull(),
  warranty: varchar("warranty", { length: 120 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  skuUnique: uniqueIndex("personal_products_sku_unique").on(table.sku),
  barcodeUnique: uniqueIndex("personal_products_barcode_unique").on(table.barcode),
}));

export type PersonalProduct = typeof personalProducts.$inferSelect;
export type InsertPersonalProduct = typeof personalProducts.$inferInsert;

export const storeSettings = mysqlTable("store_settings", {
  id: int("id").primaryKey().default(1),
  commerceMode: mysqlEnum("commerceMode", ["shopify", "personal"]).default("shopify").notNull(),
  brandName: varchar("brandName", { length: 120 }).default("Zero Technology").notNull(),
  brandTagline: varchar("brandTagline", { length: 120 }).default("Laptop care").notNull(),
  brandLogoUrl: text("brandLogoUrl"),
  brandLogoKey: varchar("brandLogoKey", { length: 500 }),
  brandLogoScale: int("brandLogoScale").default(100).notNull(),
  sisterBrandLogoUrl: text("sisterBrandLogoUrl"),
  sisterBrandLogoKey: varchar("sisterBrandLogoKey", { length: 500 }),
  sisterBrandLogoFit: mysqlEnum("sisterBrandLogoFit", ["contain", "cover"]).default("contain").notNull(),
  sisterBrandLogoPosition: varchar("sisterBrandLogoPosition", { length: 30 }).default("center center").notNull(),
  sisterBrandLogoBackground: mysqlEnum("sisterBrandLogoBackground", ["badge", "transparent"]).default("badge").notNull(),
  masterOwnerName: varchar("masterOwnerName", { length: 180 }),
  masterOwnerEmail: varchar("masterOwnerEmail", { length: 320 }),
  masterOwnerPasswordHash: varchar("masterOwnerPasswordHash", { length: 255 }),
  masterOwnerConfiguredAt: timestamp("masterOwnerConfiguredAt"),
  masterOwnerUpdatedByOpenId: varchar("masterOwnerUpdatedByOpenId", { length: 64 }),
  secondMasterOwnerName: varchar("secondMasterOwnerName", { length: 180 }),
  secondMasterOwnerEmail: varchar("secondMasterOwnerEmail", { length: 320 }),
  secondMasterOwnerPasswordHash: varchar("secondMasterOwnerPasswordHash", { length: 255 }),
  secondMasterOwnerConfiguredAt: timestamp("secondMasterOwnerConfiguredAt"),
  secondMasterOwnerUpdatedByOpenId: varchar("secondMasterOwnerUpdatedByOpenId", { length: 64 }),
  homepageHeroMediaUrl: text("homepageHeroMediaUrl"),
  homepageHeroMediaKey: varchar("homepageHeroMediaKey", { length: 500 }),
  homepageHeroMediaType: varchar("homepageHeroMediaType", { length: 20 }),
  homepageHeroMediaName: varchar("homepageHeroMediaName", { length: 180 }),
  seoTitle: varchar("seoTitle", { length: 180 }).default("Zero Technology | Laptop Repair, Accessories & Genuine Parts"),
  seoDescription: varchar("seoDescription", { length: 320 }).default("Zero Technology provides laptop repair, genuine accessories, upgrades, batteries, chargers, storage, and certified service in Bangladesh."),
  seoKeywords: text("seoKeywords"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StoreSettings = typeof storeSettings.$inferSelect;
export type InsertStoreSettings = typeof storeSettings.$inferInsert;

export const personalOrders = mysqlTable("personal_orders", {
  id: int("id").autoincrement().primaryKey(),
  orderNumber: varchar("orderNumber", { length: 32 }).notNull().unique(),
  customerName: varchar("customerName", { length: 180 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 40 }).notNull(),
  address: text("address").notNull(),
  city: varchar("city", { length: 120 }).notNull(),
  zipCode: varchar("zipCode", { length: 30 }).notNull(),
  deliveryInstructions: text("deliveryInstructions"),
  paymentMethod: varchar("paymentMethod", { length: 40 }).notNull(),
  itemsJson: text("itemsJson").notNull(),
  totalCents: int("totalCents").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  status: mysqlEnum("status", ["new", "processing", "completed", "cancelled"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PersonalOrder = typeof personalOrders.$inferSelect;
export type InsertPersonalOrder = typeof personalOrders.$inferInsert;
