import { and, desc, eq, sql } from "drizzle-orm";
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

export async function updateUserProfile(openId: string, input: { phone: string | null; deliveryAddressesJson: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(users).set(input).where(eq(users.openId, openId));
}

export async function listPersonalCategories() {
  const db = await getDb();
  if (!db) return [];
  const mainCategories = [
    ["Accessories & Peripherals", "accessories-peripherals"],
    ["Chargers & Power", "chargers-power"],
    ["Displays & Batteries", "displays-batteries"],
    ["Laptops & Notebooks", "laptops-notebooks"],
    ["RAM & SSD Storage", "ram-ssd-storage"],
    ["Repair Service Parts", "repair-service-parts"],
  ] as const;
  const existing = await db.select().from(personalCategories);
  for (const [name, slug] of mainCategories) {
    const normalizedName = name.trim().toLowerCase();
    const category = existing.find(item => item.slug === slug || item.name.trim().toLowerCase() === normalizedName);
    if (!category) {
      // The homepage and shop can request categories concurrently. MySQL's
      // duplicate-key update makes this initializer safe to run repeatedly.
      await db.insert(personalCategories).values({ name, slug, description: `Main category for ${name}`, parentId: null }).onDuplicateKeyUpdate({
        set: { description: `Main category for ${name}`, parentId: null },
      });
    } else if (category.parentId !== null) {
      await db.update(personalCategories).set({ parentId: null }).where(eq(personalCategories.id, category.id));
    }
  }
  const normalized = await db.select().from(personalCategories);
  const laptops = normalized.find(category => category.name === "Laptops & Notebooks");
  for (const category of normalized) {
    if (category.parentId !== category.id) continue;
    const parentId = category.name.trim().toLowerCase() === "macbook" && laptops ? laptops.id : null;
    await db.update(personalCategories).set({ parentId }).where(eq(personalCategories.id, category.id));
  }
  return db.select().from(personalCategories).orderBy(personalCategories.name);
}

export async function getPersonalCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(personalCategories).where(eq(personalCategories.id, id)).limit(1);
  return result[0];
}

export async function getPersonalCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(personalCategories).where(eq(personalCategories.slug, slug)).limit(1);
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

export async function seedDemoProductsForCategories() {
  let categories = await listPersonalCategories();
  if (categories.length === 0) {
    const starterCategories = [
      ["Laptops & Notebooks", "laptops-notebooks"],
      ["Chargers & Power", "chargers-power"],
      ["RAM & SSD Storage", "ram-ssd-storage"],
      ["Displays & Batteries", "displays-batteries"],
      ["Accessories & Peripherals", "accessories-peripherals"],
      ["Repair Service Parts", "repair-service-parts"],
    ] as const;
    for (const [name, slug] of starterCategories) {
      await createPersonalCategory({ name, slug, description: `Demo category for ${name}`, parentId: null });
    }
    categories = await listPersonalCategories();
  }
  const products = await listPersonalProducts();
  const existingHandles = new Set(products.map(product => product.handle));
  const created: Array<{ categoryId: number; categoryName: string; title: string }> = [];
  for (const category of categories) {
    const handle = `demo-${category.slug}`;
    const existing = products.find(product => product.handle === handle);
    if (existing) {
      if (!existing.available || existing.inventory < 1) {
        await updatePersonalProduct(existing.id, { available: 1, inventory: 10 });
      }
      continue;
    }
    const identifiers = await generateUniquePersonalIdentifiers(category.id);
    const title = `[Demo] ${category.name} Product`;
    await createPersonalProduct({
      title,
      handle,
      description: `Demo placeholder for ${category.name}. Replace this content with your real product details and image.`,
      detailsJson: JSON.stringify({ demo: "true", note: "Replace with real product identity" }),
      brand: "Demo brand",
      sku: identifiers.sku,
      barcode: identifiers.barcode,
      priceCents: 0,
      discountCents: 0,
      currency: "BTD",
      imageUrl: null,
      galleryJson: JSON.stringify([]),
      categoryId: category.id,
      specificationsJson: JSON.stringify([]),
      variantsJson: JSON.stringify([]),
      sizesJson: JSON.stringify([]),
      colorsJson: JSON.stringify([]),
      variantInventoryJson: JSON.stringify([]),
      ratingBps: 0,
      inventory: 10,
      available: 1,
      warranty: "Replace with real warranty",
    });
    existingHandles.add(handle);
    created.push({ categoryId: category.id, categoryName: category.name, title });
  }
  return { created, totalCategories: categories.length };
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
  const shopifyConfigured = Boolean(ENV.shopifyStoreDomain && ENV.shopifyStorefrontApiAccessToken);
  const defaultCommerceMode = shopifyConfigured ? "shopify" : "personal";
  if (!db) return { id: 1, commerceMode: defaultCommerceMode as "shopify" | "personal", brandName: "Zero Technology", brandTagline: "Laptop care", brandLogoUrl: null, brandLogoKey: null, brandLogoScale: 100, seoTitle: "Zero Technology | Laptop Repair, Accessories & Genuine Parts", seoDescription: "Zero Technology provides laptop repair, genuine accessories, upgrades, batteries, chargers, storage, and certified service in Bangladesh.", seoKeywords: null, sisterBrandLogoUrl: null, sisterBrandLogoKey: null, sisterBrandLogoFit: "contain" as const, sisterBrandLogoPosition: "center center", sisterBrandLogoBackground: "badge" as const, masterOwnerName: null, masterOwnerEmail: null, masterOwnerPasswordHash: null, masterOwnerConfiguredAt: null, masterOwnerUpdatedByOpenId: null, secondMasterOwnerName: null, secondMasterOwnerEmail: null, secondMasterOwnerPasswordHash: null, secondMasterOwnerConfiguredAt: null, secondMasterOwnerUpdatedByOpenId: null, homepageHeroMediaUrl: null, homepageHeroMediaKey: null, homepageHeroMediaType: null, homepageHeroMediaName: null, updatedAt: new Date() };
  const result = await db.select().from(storeSettings).where(eq(storeSettings.id, 1)).limit(1);
  const settings = result[0] ?? { id: 1, commerceMode: defaultCommerceMode as "shopify" | "personal", brandName: "Zero Technology", brandTagline: "Laptop care", brandLogoUrl: null, brandLogoKey: null, brandLogoScale: 100, seoTitle: "Zero Technology | Laptop Repair, Accessories & Genuine Parts", seoDescription: "Zero Technology provides laptop repair, genuine accessories, upgrades, batteries, chargers, storage, and certified service in Bangladesh.", seoKeywords: null, sisterBrandLogoUrl: null, sisterBrandLogoKey: null, sisterBrandLogoFit: "contain" as const, sisterBrandLogoPosition: "center center", sisterBrandLogoBackground: "badge" as const, masterOwnerName: null, masterOwnerEmail: null, masterOwnerPasswordHash: null, masterOwnerConfiguredAt: null, masterOwnerUpdatedByOpenId: null, secondMasterOwnerName: null, secondMasterOwnerEmail: null, secondMasterOwnerPasswordHash: null, secondMasterOwnerConfiguredAt: null, secondMasterOwnerUpdatedByOpenId: null, homepageHeroMediaUrl: null, homepageHeroMediaKey: null, homepageHeroMediaType: null, homepageHeroMediaName: null, updatedAt: new Date() };
  if (!settings.brandLogoScale) return { ...settings, brandLogoScale: 100 };
  return !shopifyConfigured && settings.commerceMode === "shopify" ? { ...settings, commerceMode: "personal" as const } : settings;
}

export async function setStoreCommerceMode(commerceMode: "shopify" | "personal") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(storeSettings).values({ id: 1, commerceMode }).onDuplicateKeyUpdate({ set: { commerceMode } });
}
export async function setStoreSeoSettings(input: { seoTitle: string; seoDescription: string; seoKeywordsJson: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(storeSettings).values({ id: 1, seoTitle: input.seoTitle, seoDescription: input.seoDescription, seoKeywords: input.seoKeywordsJson }).onDuplicateKeyUpdate({ set: { seoTitle: input.seoTitle, seoDescription: input.seoDescription, seoKeywords: input.seoKeywordsJson } });
}

export async function setStoreBrandSettings(input: { brandName: string; brandTagline: string; brandLogoUrl: string | null; brandLogoKey: string | null; brandLogoScale: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const current = await getStoreSettings();
  await db.insert(storeSettings).values({
    id: 1,
    commerceMode: current.commerceMode,
    brandName: input.brandName,
    brandTagline: input.brandTagline,
    brandLogoUrl: input.brandLogoUrl,
    brandLogoKey: input.brandLogoKey,
    brandLogoScale: input.brandLogoScale,
  }).onDuplicateKeyUpdate({
    set: {
      brandName: input.brandName,
      brandTagline: input.brandTagline,
      brandLogoUrl: input.brandLogoUrl,
      brandLogoKey: input.brandLogoKey,
      brandLogoScale: input.brandLogoScale,
    },
  });
}

export async function setSisterBrandLogo(input: { url: string | null; key: string | null; fit: "contain" | "cover"; position: string; background: "badge" | "transparent" }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(storeSettings).values({
    id: 1,
    sisterBrandLogoUrl: input.url,
    sisterBrandLogoKey: input.key,
    sisterBrandLogoFit: input.fit,
    sisterBrandLogoPosition: input.position,
    sisterBrandLogoBackground: input.background,
  }).onDuplicateKeyUpdate({
    set: {
      sisterBrandLogoUrl: input.url,
      sisterBrandLogoKey: input.key,
      sisterBrandLogoFit: input.fit,
      sisterBrandLogoPosition: input.position,
      sisterBrandLogoBackground: input.background,
    },
  });
}
export async function setHomepageHeroMedia(input: { url: string | null; key: string | null; type: "image" | "video" | null; name: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(storeSettings).values({
    id: 1,
    homepageHeroMediaUrl: input.url,
    homepageHeroMediaKey: input.key,
    homepageHeroMediaType: input.type,
    homepageHeroMediaName: input.name,
  }).onDuplicateKeyUpdate({
    set: {
      homepageHeroMediaUrl: input.url,
      homepageHeroMediaKey: input.key,
      homepageHeroMediaType: input.type,
      homepageHeroMediaName: input.name,
    },
  });
}

export async function setMasterOwnerSettings(input: { name: string; email: string; passwordHash?: string; updatedByOpenId: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const current = await getStoreSettings();
  const values = {
    id: 1,
    commerceMode: current.commerceMode,
    brandName: current.brandName,
    brandTagline: current.brandTagline,
    brandLogoUrl: current.brandLogoUrl,
    brandLogoKey: current.brandLogoKey,
    brandLogoScale: current.brandLogoScale,
    secondMasterOwnerName: current.secondMasterOwnerName,
    secondMasterOwnerEmail: current.secondMasterOwnerEmail,
    secondMasterOwnerPasswordHash: current.secondMasterOwnerPasswordHash,
    secondMasterOwnerConfiguredAt: current.secondMasterOwnerConfiguredAt,
    secondMasterOwnerUpdatedByOpenId: current.secondMasterOwnerUpdatedByOpenId,
    masterOwnerName: input.name,
    masterOwnerEmail: input.email,
    ...(input.passwordHash ? { masterOwnerPasswordHash: input.passwordHash } : {}),
    masterOwnerConfiguredAt: current.masterOwnerConfiguredAt ?? new Date(),
    masterOwnerUpdatedByOpenId: input.updatedByOpenId,
  };
  await db.insert(storeSettings).values(values).onDuplicateKeyUpdate({
    set: {
      masterOwnerName: input.name,
      masterOwnerEmail: input.email,
      ...(input.passwordHash ? { masterOwnerPasswordHash: input.passwordHash } : {}),
      masterOwnerConfiguredAt: current.masterOwnerConfiguredAt ?? new Date(),
      masterOwnerUpdatedByOpenId: input.updatedByOpenId,
    },
  });
}

export async function setSecondMasterOwnerSettings(input: { name: string; email: string; passwordHash: string; updatedByOpenId: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const current = await getStoreSettings();
  await db.insert(storeSettings).values({
    id: 1,
    commerceMode: current.commerceMode,
    brandName: current.brandName,
    brandTagline: current.brandTagline,
    brandLogoUrl: current.brandLogoUrl,
    brandLogoKey: current.brandLogoKey,
    brandLogoScale: current.brandLogoScale,
    masterOwnerName: current.masterOwnerName,
    masterOwnerEmail: current.masterOwnerEmail,
    masterOwnerPasswordHash: current.masterOwnerPasswordHash,
    masterOwnerConfiguredAt: current.masterOwnerConfiguredAt,
    masterOwnerUpdatedByOpenId: current.masterOwnerUpdatedByOpenId,
    secondMasterOwnerName: input.name,
    secondMasterOwnerEmail: input.email,
    secondMasterOwnerPasswordHash: input.passwordHash,
    secondMasterOwnerConfiguredAt: current.secondMasterOwnerConfiguredAt ?? new Date(),
    secondMasterOwnerUpdatedByOpenId: input.updatedByOpenId,
  }).onDuplicateKeyUpdate({
    set: {
      secondMasterOwnerName: input.name,
      secondMasterOwnerEmail: input.email,
      secondMasterOwnerPasswordHash: input.passwordHash,
      secondMasterOwnerConfiguredAt: current.secondMasterOwnerConfiguredAt ?? new Date(),
      secondMasterOwnerUpdatedByOpenId: input.updatedByOpenId,
    },
  });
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

export async function listPersonalOrdersByEmail(email: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(personalOrders)
    .where(sql`LOWER(${personalOrders.email}) = ${email.trim().toLowerCase()}`)
    .orderBy(desc(personalOrders.createdAt));
}

export async function updatePersonalOrderStatus(id: number, status: "new" | "processing" | "completed" | "cancelled") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(personalOrders).set({ status }).where(eq(personalOrders.id, id));
}
