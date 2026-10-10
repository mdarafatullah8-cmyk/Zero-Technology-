import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertPersonalCategory,
  InsertPersonalProduct,
  InsertUser,
  personalCategories,
  personalProducts,
  personalOrders,
  InsertPersonalOrder,
  storeSettings,
  users,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function listPersonalCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(personalCategories).orderBy(personalCategories.name);
}

export async function getPersonalCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(personalCategories).where(eq(personalCategories.id, id)).limit(1);
  return result[0];
}

export async function getPersonalProductBySku(sku: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(personalProducts).where(eq(personalProducts.sku, sku)).limit(1);
  return result[0];
}

export async function getPersonalProductByBarcode(barcode: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(personalProducts).where(eq(personalProducts.barcode, barcode)).limit(1);
  return result[0];
}

export async function generateUniquePersonalIdentifiers(categoryId?: number | null) {
  const category = categoryId ? await getPersonalCategoryById(categoryId) : undefined;
  const categoryToken = (category?.name ?? "GEN").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 8) || "GEN";
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const suffix = String(Math.floor(Math.random() * 9000) + 1000).padStart(4, "0");
    const code = `TSL-${categoryToken}-${suffix}-${year}`;
    if (!(await getPersonalProductBySku(code)) && !(await getPersonalProductByBarcode(code))) return { sku: code, barcode: code };
  }
  throw new Error("Unable to generate a unique SKU and barcode. Please try again.");
}

export async function createPersonalCategory(input: InsertPersonalCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(personalCategories).values(input);
}

export async function updatePersonalCategory(id: number, input: Partial<InsertPersonalCategory>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(personalCategories).set(input).where(eq(personalCategories.id, id));
}

export async function deletePersonalCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(personalCategories).where(eq(personalCategories.id, id));
}

export async function listPersonalProducts(categoryId?: number) {
  const db = await getDb();
  if (!db) return [];
  const query = db.select().from(personalProducts);
  if (categoryId) {
    return query.where(eq(personalProducts.categoryId, categoryId)).orderBy(desc(personalProducts.updatedAt));
  }
  return query.orderBy(desc(personalProducts.updatedAt));
}

export async function getPersonalProductByHandle(handle: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(personalProducts).where(eq(personalProducts.handle, handle)).limit(1);
  return result[0];
}

export async function generatePersonalProductCodesForIds(ids: number[], overwriteExisting = false) {
  const products = await listPersonalProducts();
  const selected = products.filter(product => ids.includes(product.id));
  const updated: Array<{ id: number; title: string; sku: string; barcode: string }> = [];
  for (const product of selected) {
    if (!overwriteExisting && product.sku && product.barcode) {
      updated.push({ id: product.id, title: product.title, sku: product.sku, barcode: product.barcode });
      continue;
    }
    const generated = await generateUniquePersonalIdentifiers(product.categoryId);
    const sku = overwriteExisting || !product.sku ? generated.sku : product.sku;
    const barcode = overwriteExisting || !product.barcode ? generated.barcode : product.barcode;
    await updatePersonalProduct(product.id, { sku, barcode });
    updated.push({ id: product.id, title: product.title, sku, barcode });
  }
  return updated;
}

export async function createPersonalProduct(input: InsertPersonalProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(personalProducts).values(input);
}

export async function updatePersonalProduct(id: number, input: Partial<InsertPersonalProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(personalProducts).set(input).where(eq(personalProducts.id, id));
}

export async function deletePersonalProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(personalProducts).where(eq(personalProducts.id, id));
}

export async function getStoreSettings() {
  const db = await getDb();
  if (!db) return { id: 1, commerceMode: "shopify" as const, brandLogoUrl: null, brandLogoKey: null, brandLogoAlt: null, brandLogoVisible: 1, siteTitle: null, faviconUrl: null, faviconKey: null, appIcon192Url: null, appIcon192Key: null, appIcon512Url: null, appIcon512Key: null, updatedAt: new Date() };
  const result = await db.select().from(storeSettings).where(eq(storeSettings.id, 1)).limit(1);
  return result[0] ?? { id: 1, commerceMode: "shopify" as const, brandLogoUrl: null, brandLogoKey: null, brandLogoAlt: null, brandLogoVisible: 1, siteTitle: null, faviconUrl: null, faviconKey: null, appIcon192Url: null, appIcon192Key: null, appIcon512Url: null, appIcon512Key: null, updatedAt: new Date() };
}

export async function setStoreCommerceMode(commerceMode: "shopify" | "personal") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(storeSettings).values({ id: 1, commerceMode }).onDuplicateKeyUpdate({ set: { commerceMode } });
}

export async function setStoreBrandLogo(input: { brandLogoUrl: string; brandLogoKey: string; brandLogoAlt: string; brandLogoVisible: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(storeSettings).values({ id: 1, ...input }).onDuplicateKeyUpdate({ set: input });
}

export async function updateStoreBrandLogo(input: { brandLogoAlt?: string; brandLogoVisible?: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(storeSettings).values({ id: 1, ...input }).onDuplicateKeyUpdate({ set: input });
}

export async function removeStoreBrandLogo() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(storeSettings).set({ brandLogoUrl: null, brandLogoKey: null, brandLogoAlt: null, brandLogoVisible: 0 }).where(eq(storeSettings.id, 1));
}

export async function updateStoreBranding(input: { siteTitle?: string; faviconUrl?: string; faviconKey?: string; appIcon192Url?: string; appIcon192Key?: string; appIcon512Url?: string; appIcon512Key?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(storeSettings).values({ id: 1, ...input }).onDuplicateKeyUpdate({ set: input });
}

export async function createPersonalOrder(input: Omit<InsertPersonalOrder, "orderNumber">) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;
  await db.insert(personalOrders).values({ ...input, orderNumber });
  return orderNumber;
}

export async function listPersonalOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(personalOrders).orderBy(desc(personalOrders.createdAt));
}

export async function updatePersonalOrderStatus(id: number, status: "new" | "processing" | "completed" | "cancelled") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(personalOrders).set({ status }).where(eq(personalOrders.id, id));
}
