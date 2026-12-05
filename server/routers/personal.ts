import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  createPersonalCategory,
  createPersonalProduct,
  createPersonalOrder,
  deletePersonalCategory,
  deletePersonalProduct,
  getPersonalCategoryById,
  getPersonalCategoryBySlug,
  getPersonalProductByHandle,
  getPersonalProductBySku,
  getPersonalProductByBarcode,
  generateUniquePersonalIdentifiers,
  generatePersonalProductCodesForIds,
  getStoreSettings,
  setStoreBrandSettings,
  listPersonalCategories,
  listPersonalProducts,
  seedDemoProductsForCategories,
  setMasterOwnerSettings,
  setSecondMasterOwnerSettings,
  setSisterBrandLogo,
  setHomepageHeroMedia,
  setStoreCommerceMode,
  setStoreSeoSettings,
  updatePersonalCategory,
  updatePersonalProduct,
  listPersonalOrders,
  listPersonalOrdersByEmail,
  updatePersonalOrderStatus,
  getUserByOpenId,
  updateUserProfile,
} from "../db";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import { ENV } from "../_core/env";
import { hashOwnerPassword, verifyOwnerPassword } from "../owner-security";

const mediaSchema = z.object({
  type: z.enum(["image", "video"]),
  url: z.string().trim().min(1).max(2000),
  key: z.string().trim().max(500).optional(),
  alt: z.string().trim().max(255).optional(),
});

const categoryInput = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(1000).optional(),
  parentId: z.number().int().positive().nullable().optional(),
  imageUrl: z.string().trim().max(2000).nullable().optional(),
  imageKey: z.string().trim().max(500).nullable().optional(),
});

const specificationSchema = z.object({ label: z.string().trim().min(1).max(120), value: z.string().trim().max(500) });
const variantSchema = z.object({
  sku: z.string().trim().max(120).optional(),
  title: z.string().trim().min(1).max(255),
  attributes: z.record(z.string(), z.string().trim().max(120)),
  priceCents: z.number().int().min(0).max(100_000_000),
  inventory: z.number().int().min(0).max(1_000_000),
  imageUrl: z.string().trim().max(2000).optional(),
});

const productInput = z.object({
  title: z.string().trim().min(1).max(255),
  titleBn: z.string().trim().max(255).optional(),
  titlePl: z.string().trim().max(255).optional(),
  handle: z.string().trim().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(10000).optional(),
  descriptionBn: z.string().trim().max(10000).optional(),
  descriptionPl: z.string().trim().max(10000).optional(),
  details: z.record(z.string(), z.string().trim().max(500)).optional().default({}),
  brand: z.string().trim().max(120).optional(),
  sku: z.string().trim().max(120).optional(),
  barcode: z.string().trim().max(120).optional(),
  autoGenerateCodes: z.boolean().optional().default(false),
  priceCents: z.number().int().min(0).max(100_000_000),
  priceUsdCents: z.number().int().min(0).max(100_000_000).nullable().optional(),
  priceBdtCents: z.number().int().min(0).max(100_000_000).nullable().optional(),
  discountCents: z.number().int().min(0).max(100_000_000).default(0),
  currency: z.string().trim().length(3).transform(value => value.toUpperCase()),
  saleType: z.enum(["percent", "amount"]).nullable().optional(),
  saleValue: z.number().int().min(0).max(100_000_000).nullable().optional(),
  saleStartsAt: z.string().datetime().nullable().optional(),
  saleEndsAt: z.string().datetime().nullable().optional(),
  imageUrl: z.string().trim().max(2000).optional().or(z.literal("")),
  gallery: z.array(mediaSchema).max(50).optional().default([]),
  categoryId: z.number().int().positive().nullable().optional(),
  inventory: z.number().int().min(0).max(1_000_000),
  available: z.boolean(),
  warranty: z.string().trim().max(120).optional(),
  specifications: z.array(specificationSchema).max(100).optional().default([]),
  variants: z.array(variantSchema).max(100).optional().default([]),
  sizes: z.array(z.string().trim().min(1).max(80)).max(100).optional().default([]),
  colors: z.array(z.string().trim().min(1).max(80)).max(100).optional().default([]),
  variantInventory: z.array(z.object({ size: z.string().trim().max(80), color: z.string().trim().max(80), inventory: z.number().int().min(0).max(1_000_000), sku: z.string().trim().max(120).optional() })).max(500).optional().default([]),
  ratingBps: z.number().int().min(0).max(500).default(0),
  seoTitle: z.string().trim().max(180).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  seoKeywords: z.string().trim().max(12000).optional(),
});

const orderItemSchema = z.object({
  productTitle: z.string().min(1).max(255),
  variantTitle: z.string().max(255),
  quantity: z.number().int().min(1).max(99),
  unitPrice: z.object({ amount: z.string(), currencyCode: z.string().length(3) }),
  lineTotal: z.object({ amount: z.string(), currencyCode: z.string().length(3) }),
});

const personalOrderInput = z.object({
  customerName: z.string().trim().min(1).max(180),
  email: z.string().email().max(320),
  phone: z.string().trim().min(3).max(40),
  address: z.string().trim().min(1).max(2000),
  city: z.string().trim().min(1).max(120),
  zipCode: z.string().trim().min(1).max(30),
  deliveryInstructions: z.string().trim().max(1000).optional().default(""),
  paymentMethod: z.enum(["bkash", "nagad", "rocket", "cod"]),
  items: z.array(orderItemSchema).min(1).max(50),
  totalCents: z.number().int().positive(),
  currency: z.string().length(3),
});

const deliveryAddressSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(80),
  address: z.string().trim().min(1).max(2000),
  city: z.string().trim().min(1).max(120),
  zipCode: z.string().trim().min(1).max(30),
  instructions: z.string().trim().max(1000).optional().default(""),
});

const buyerProfilePatch = z.object({
  phone: z.string().trim().max(40).nullable(),
  addresses: z.array(deliveryAddressSchema).max(5),
});

const categoryPatch = categoryInput.partial();
const productPatch = productInput.partial();

async function validateCategoryParent(parentId: number | null | undefined, categoryId?: number) {
  if (parentId == null) return;
  if (categoryId === parentId) throw new TRPCError({ code: "BAD_REQUEST", message: "A category cannot be its own parent." });
  const parent = await getPersonalCategoryById(parentId);
  if (!parent) throw new TRPCError({ code: "BAD_REQUEST", message: "Choose an existing main category as the parent." });
  if (parent.parentId !== null) throw new TRPCError({ code: "BAD_REQUEST", message: "Subcategories can only be created directly inside a main category." });
}

async function resolveUniqueCategorySlug(slug: string, ignoreId?: number) {
  const base = slug.trim().toLowerCase();
  let candidate = base;
  let suffix = 2;
  while (true) {
    const existing = await getPersonalCategoryBySlug(candidate);
    if (!existing || existing.id === ignoreId) return candidate;
    const suffixText = `-${suffix}`;
    candidate = `${base.slice(0, Math.max(1, 160 - suffixText.length))}${suffixText}`;
    suffix += 1;
  }
}

const masterOwnerInput = z.object({
  name: z.string().trim().min(1).max(180),
  email: z.string().trim().email().max(320),
  currentPassword: z.string().min(1).max(128).optional(),
  newPassword: z.string().min(12).max(128).optional(),
});

const secondMasterOwnerInput = z.object({
  name: z.string().trim().min(1).max(180),
  email: z.string().trim().email().max(320),
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(12).max(128),
});

async function assertVerifiedMasterOwner(user: { role: string; openId: string; email?: string | null }, settings?: Awaited<ReturnType<typeof getStoreSettings>>) {
  const verifiedSettings = settings ?? await getStoreSettings();
  const isEnvironmentOwner = Boolean(ENV.ownerOpenId && user.openId === ENV.ownerOpenId);
  const normalizedEmail = user.email?.trim().toLowerCase();
  const isConfiguredOwner = Boolean(normalizedEmail && [verifiedSettings.masterOwnerEmail, verifiedSettings.secondMasterOwnerEmail].some(email => email?.trim().toLowerCase() === normalizedEmail));
  if (user.role !== "admin" || (!isEnvironmentOwner && !isConfiguredOwner)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Only the verified master owner can change these settings." });
  }
}

type ProductInput = z.infer<typeof productInput>;
type ProductPatch = z.infer<typeof productPatch>;
type CodeRecord = { id: number } | undefined;

export async function ensureUniquePersonalCodes(values: { sku?: string | null; barcode?: string | null }, findSku: (value: string) => Promise<CodeRecord>, findBarcode: (value: string) => Promise<CodeRecord>, ignoreId?: number) {
  if (values.sku) {
    const [existingSku, existingBarcode] = await Promise.all([findSku(values.sku), findBarcode(values.sku)]);
    if ((existingSku && existingSku.id !== ignoreId) || (existingBarcode && existingBarcode.id !== ignoreId)) throw new TRPCError({ code: "CONFLICT", message: "SKU already exists as a SKU or barcode." });
  }
  if (values.barcode) {
    const [existingBarcode, existingSku] = await Promise.all([findBarcode(values.barcode), findSku(values.barcode)]);
    if ((existingBarcode && existingBarcode.id !== ignoreId) || (existingSku && existingSku.id !== ignoreId)) throw new TRPCError({ code: "CONFLICT", message: "Barcode already exists as a barcode or SKU." });
  }
}

async function resolveUniqueProductHandle(handle: string, ignoreId?: number) {
  const base = handle.trim().toLowerCase();
  let candidate = base;
  let suffix = 2;
  while (true) {
    const existing = await getPersonalProductByHandle(candidate);
    if (!existing || existing.id === ignoreId) return candidate;
    const suffixText = `-${suffix}`;
    candidate = `${base.slice(0, Math.max(1, 180 - suffixText.length))}${suffixText}`;
    suffix += 1;
  }
}

export function normalizeProduct(input: ProductInput) {
  const { gallery, specifications, variants, sizes, colors, variantInventory, details, available, imageUrl, description, descriptionBn, descriptionPl, warranty, brand, sku, barcode, titleBn, titlePl, saleStartsAt, saleEndsAt, autoGenerateCodes: _autoGenerateCodes, seoTitle, seoDescription, seoKeywords, ...rest } = input;
  return {
    ...rest,
    titleBn: titleBn || null,
    titlePl: titlePl || null,
    descriptionBn: descriptionBn || null,
    descriptionPl: descriptionPl || null,
    detailsJson: JSON.stringify(details ?? {}),
    saleStartsAt: saleStartsAt ? new Date(saleStartsAt) : null,
    saleEndsAt: saleEndsAt ? new Date(saleEndsAt) : null,
    brand: brand || null,
    sku: sku || null,
    barcode: barcode || null,
    seoTitle: seoTitle || null,
    seoDescription: seoDescription || null,
    seoKeywords: seoKeywords || null,
    galleryJson: JSON.stringify(gallery ?? []),
    specificationsJson: JSON.stringify(specifications ?? []),
    variantsJson: JSON.stringify(variants ?? []),
    sizesJson: JSON.stringify(sizes ?? []),
    colorsJson: JSON.stringify(colors ?? []),
    variantInventoryJson: JSON.stringify(variantInventory ?? []),
    available: available ? 1 : 0,
    imageUrl: imageUrl || null,
    description: description || null,
    warranty: warranty || null,
  };
}

function normalizeProductPatch(input: ProductPatch) {
  const { gallery, specifications, variants, sizes, colors, variantInventory, details, available, imageUrl, description, descriptionBn, descriptionPl, warranty, brand, sku, barcode, titleBn, titlePl, saleStartsAt, saleEndsAt, autoGenerateCodes: _autoGenerateCodes, seoTitle, seoDescription, seoKeywords, ...rest } = input;
  return {
    ...rest,
    ...(titleBn === undefined ? {} : { titleBn: titleBn || null }),
    ...(titlePl === undefined ? {} : { titlePl: titlePl || null }),
    ...(descriptionBn === undefined ? {} : { descriptionBn: descriptionBn || null }),
    ...(descriptionPl === undefined ? {} : { descriptionPl: descriptionPl || null }),
    ...(details === undefined ? {} : { detailsJson: JSON.stringify(details) }),
    ...(saleStartsAt === undefined ? {} : { saleStartsAt: saleStartsAt ? new Date(saleStartsAt) : null }),
    ...(saleEndsAt === undefined ? {} : { saleEndsAt: saleEndsAt ? new Date(saleEndsAt) : null }),
    ...(brand === undefined ? {} : { brand: brand || null }),
    ...(sku === undefined ? {} : { sku: sku || null }),
    ...(barcode === undefined ? {} : { barcode: barcode || null }),
    ...(seoTitle === undefined ? {} : { seoTitle: seoTitle || null }),
    ...(seoDescription === undefined ? {} : { seoDescription: seoDescription || null }),
    ...(seoKeywords === undefined ? {} : { seoKeywords: seoKeywords || null }),
    ...(gallery === undefined ? {} : { galleryJson: JSON.stringify(gallery) }),
    ...(specifications === undefined ? {} : { specificationsJson: JSON.stringify(specifications) }),
    ...(variants === undefined ? {} : { variantsJson: JSON.stringify(variants) }),
    ...(sizes === undefined ? {} : { sizesJson: JSON.stringify(sizes) }),
    ...(colors === undefined ? {} : { colorsJson: JSON.stringify(colors) }),
    ...(variantInventory === undefined ? {} : { variantInventoryJson: JSON.stringify(variantInventory) }),
    ...(available === undefined ? {} : { available: available ? 1 : 0 }),
    ...(imageUrl === undefined ? {} : { imageUrl: imageUrl || null }),
    ...(description === undefined ? {} : { description: description || null }),
    ...(warranty === undefined ? {} : { warranty: warranty || null }),
  };
}

export const personalRouter = router({
  settings: router({
    get: publicProcedure.query(() => getStoreSettings()),
    setMode: adminProcedure
      .input(z.object({ commerceMode: z.enum(["shopify", "personal"]) }))
      .mutation(({ input }) => setStoreCommerceMode(input.commerceMode)),
    updateBrand: adminProcedure
      .input(z.object({
        brandName: z.string().trim().min(1).max(120),
        brandTagline: z.string().trim().min(1).max(120),
        logoDataUrl: z.string().max(12_000_000).optional(),
        brandLogoScale: z.number().int().min(60).max(180).default(100),
      }))
      .mutation(async ({ input }) => {
        let brandLogoUrl: string | null = null;
        let brandLogoKey: string | null = null;
        if (input.logoDataUrl) {
          const match = input.logoDataUrl.match(/^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,([A-Za-z0-9+/=]+)$/);
          if (!match) throw new TRPCError({ code: "BAD_REQUEST", message: "Upload a PNG, JPEG, WebP, or SVG logo." });
          const [, contentType, encoded] = match;
          const data = Buffer.from(encoded, "base64");
          if (data.byteLength > 8 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Logo must be smaller than 8 MB." });
          const uploaded = await storagePut(`media-library/brand/${input.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "logo"}`, data, contentType);
          brandLogoUrl = uploaded.url;
          brandLogoKey = uploaded.key;
        } else {
          const current = await getStoreSettings();
          brandLogoUrl = current.brandLogoUrl;
          brandLogoKey = current.brandLogoKey;
        }
        await setStoreBrandSettings({ brandName: input.brandName, brandTagline: input.brandTagline, brandLogoUrl, brandLogoKey, brandLogoScale: input.brandLogoScale });
        return getStoreSettings();
      }),
    removeBrandLogo: adminProcedure.mutation(async () => {
      const current = await getStoreSettings();
      await setStoreBrandSettings({ brandName: current.brandName, brandTagline: current.brandTagline, brandLogoUrl: null, brandLogoKey: null, brandLogoScale: current.brandLogoScale });
      return getStoreSettings();
    }),
    updateSisterBrandLogo: adminProcedure
      .input(z.object({
        logoDataUrl: z.string().max(12_000_000).optional(),
        fit: z.enum(["contain", "cover"]).default("contain"),
        position: z.enum(["left top", "center top", "right top", "left center", "center center", "right center", "left bottom", "center bottom", "right bottom"]).default("center center"),
        background: z.enum(["badge", "transparent"]).default("badge"),
      }))
      .mutation(async ({ input }) => {
        const current = await getStoreSettings();
        let url = current.sisterBrandLogoUrl;
        let key = current.sisterBrandLogoKey;
        if (input.logoDataUrl) {
          const match = input.logoDataUrl.match(/^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,([A-Za-z0-9+/=]+)$/);
          if (!match) throw new TRPCError({ code: "BAD_REQUEST", message: "Upload a PNG, JPEG, WebP, or SVG sister-brand logo." });
          const [, contentType, encoded] = match;
          const data = Buffer.from(encoded, "base64");
          if (data.byteLength > 8 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "TheSweetLie logo must be smaller than 8 MB." });
          const uploaded = await storagePut(`media-library/brand/sister/thesweetlie-${Date.now()}`, data, contentType);
          url = uploaded.url;
          key = uploaded.key;
        }
        await setSisterBrandLogo({ url, key, fit: input.fit, position: input.position, background: input.background });
        return getStoreSettings();
      }),
    removeSisterBrandLogo: adminProcedure.mutation(async () => {
      const current = await getStoreSettings();
      await setSisterBrandLogo({ url: null, key: null, fit: current.sisterBrandLogoFit, position: current.sisterBrandLogoPosition, background: current.sisterBrandLogoBackground });
      return getStoreSettings();
    }),
    setHeroMedia: adminProcedure.input(z.object({
      url: z.string().trim().min(1).max(2000),
      key: z.string().trim().min(1).max(500),
      type: z.enum(["image", "video"]),
      name: z.string().trim().min(1).max(180),
    })).mutation(async ({ input }) => {
      await setHomepageHeroMedia(input);
      return getStoreSettings();
    }),
    removeHeroMedia: adminProcedure.mutation(async () => {
      await setHomepageHeroMedia({ url: null, key: null, type: null, name: null });
      return getStoreSettings();
    }),
    seo: router({
      get: publicProcedure.query(() => getStoreSettings()),
      update: adminProcedure.input(z.object({ seoTitle: z.string().trim().min(1).max(180), seoDescription: z.string().trim().min(1).max(320), keywords: z.array(z.string().trim().min(1).max(120)).max(1000) })).mutation(async ({ input }) => {
        await setStoreSeoSettings({ seoTitle: input.seoTitle, seoDescription: input.seoDescription, seoKeywordsJson: JSON.stringify(input.keywords) });
        return getStoreSettings();
      }),
    }),
    masterOwner: router({
      get: adminProcedure.query(async ({ ctx }) => {
        const settings = await getStoreSettings();
        await assertVerifiedMasterOwner(ctx.user, settings);
        return {
          name: settings.masterOwnerName ?? ctx.user.name ?? "",
          email: settings.masterOwnerEmail ?? ctx.user.email ?? "",
          configured: Boolean(settings.masterOwnerPasswordHash),
          updatedAt: settings.masterOwnerConfiguredAt,
        };
      }),
      update: adminProcedure.input(masterOwnerInput).mutation(async ({ ctx, input }) => {
        const settings = await getStoreSettings();
        await assertVerifiedMasterOwner(ctx.user, settings);
        if (settings.masterOwnerPasswordHash && !verifyOwnerPassword(input.currentPassword ?? "", settings.masterOwnerPasswordHash)) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Current master password is incorrect." });
        }
        if (!settings.masterOwnerPasswordHash && !input.newPassword) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Set a master password before saving owner settings." });
        }
        await setMasterOwnerSettings({
          name: input.name,
          email: input.email,
          passwordHash: input.newPassword ? hashOwnerPassword(input.newPassword) : undefined,
          updatedByOpenId: ctx.user.openId,
        });
        return { success: true as const };
      }),
      second: router({
        get: adminProcedure.query(async ({ ctx }) => {
          const settings = await getStoreSettings();
          await assertVerifiedMasterOwner(ctx.user, settings);
          return {
            name: settings.secondMasterOwnerName ?? "",
            email: settings.secondMasterOwnerEmail ?? "",
            configured: Boolean(settings.secondMasterOwnerPasswordHash),
            updatedAt: settings.secondMasterOwnerConfiguredAt,
          };
        }),
        update: adminProcedure.input(secondMasterOwnerInput).mutation(async ({ ctx, input }) => {
          const settings = await getStoreSettings();
          await assertVerifiedMasterOwner(ctx.user, settings);
          if (!settings.masterOwnerPasswordHash || !verifyOwnerPassword(input.currentPassword, settings.masterOwnerPasswordHash)) {
            throw new TRPCError({ code: "UNAUTHORIZED", message: "Primary master password is incorrect." });
          }
          await setSecondMasterOwnerSettings({ name: input.name, email: input.email, passwordHash: hashOwnerPassword(input.newPassword), updatedByOpenId: ctx.user.openId });
          return { success: true as const };
        }),
      }),
    }),
  }),
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getUserByOpenId(ctx.user.openId);
      let addresses: Array<z.infer<typeof deliveryAddressSchema>> = [];
      try {
        const parsed = profile?.deliveryAddressesJson ? JSON.parse(profile.deliveryAddressesJson) : [];
        if (Array.isArray(parsed)) addresses = parsed.filter(item => deliveryAddressSchema.safeParse(item).success);
      } catch {
        addresses = [];
      }
      return { phone: profile?.phone ?? null, addresses };
    }),
    update: protectedProcedure.input(buyerProfilePatch).mutation(async ({ ctx, input }) => {
      await updateUserProfile(ctx.user.openId, { phone: input.phone || null, deliveryAddressesJson: JSON.stringify(input.addresses) });
      return input;
    }),
  }),
  categories: router({
    list: publicProcedure.query(() => listPersonalCategories()),
    create: adminProcedure.input(categoryInput).mutation(async ({ input }) => {
      await validateCategoryParent(input.parentId);
      return createPersonalCategory({ ...input, slug: await resolveUniqueCategorySlug(input.slug) });
    }),
    update: adminProcedure
      .input(z.object({ id: z.number().int().positive(), data: categoryPatch }))
      .mutation(async ({ input }) => {
        await validateCategoryParent(input.data.parentId, input.id);
        const data = input.data.slug ? { ...input.data, slug: await resolveUniqueCategorySlug(input.data.slug, input.id) } : input.data;
        return updatePersonalCategory(input.id, data);
      }),
    remove: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ input }) => deletePersonalCategory(input.id)),
  }),
  orders: router({
    create: publicProcedure.input(personalOrderInput).mutation(({ input }) =>
      createPersonalOrder({
        customerName: input.customerName,
        email: input.email,
        phone: input.phone,
        address: input.address,
        city: input.city,
        zipCode: input.zipCode,
        deliveryInstructions: input.deliveryInstructions || null,
        paymentMethod: input.paymentMethod,
        itemsJson: JSON.stringify(input.items),
        totalCents: input.totalCents,
        currency: input.currency,
        status: "new",
      })
    ),
    list: adminProcedure.query(() => listPersonalOrders()),
    mine: protectedProcedure.query(({ ctx }) => {
      if (!ctx.user.email) return [];
      return listPersonalOrdersByEmail(ctx.user.email);
    }),
    updateStatus: adminProcedure
      .input(z.object({ id: z.number().int().positive(), status: z.enum(["new", "processing", "completed", "cancelled"]) }))
      .mutation(({ input }) => updatePersonalOrderStatus(input.id, input.status)),
  }),
  media: router({
    upload: adminProcedure.input(z.object({
      fileName: z.string().trim().min(1).max(180),
      contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "video/mp4", "video/webm", "video/quicktime"]),
      dataBase64: z.string().min(100).max(30_000_000),
    })).mutation(async ({ input, ctx }) => {
      const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
      const data = Buffer.from(input.dataBase64, "base64");
      const uploaded = await storagePut(`media-library/catalog/${ctx.user.id}/${Date.now()}-${safeName}`, data, input.contentType);
      return { ...uploaded, type: input.contentType.startsWith("video/") ? "video" as const : "image" as const, alt: safeName };
    }),
  }),
  products: router({
    list: publicProcedure
      .input(z.object({ categoryId: z.number().int().positive().optional() }).optional())
      .query(({ input }) => listPersonalProducts(input?.categoryId)),
    byHandle: publicProcedure
      .input(z.object({ handle: z.string().min(1) }))
      .query(({ input }) => getPersonalProductByHandle(input.handle)),
    create: adminProcedure.input(productInput).mutation(async ({ input }) => {
      const generated = (input.autoGenerateCodes || !input.sku || !input.barcode) ? await generateUniquePersonalIdentifiers(input.categoryId) : { sku: input.sku, barcode: input.barcode };
      const completeInput = { ...input, handle: await resolveUniqueProductHandle(input.handle), sku: input.autoGenerateCodes ? generated.sku : (input.sku || generated.sku), barcode: input.autoGenerateCodes ? generated.barcode : (input.barcode || generated.barcode) };
      await ensureUniquePersonalCodes(completeInput, getPersonalProductBySku, getPersonalProductByBarcode);
      return createPersonalProduct(normalizeProduct(completeInput));
    }),
    update: adminProcedure
      .input(z.object({ id: z.number().int().positive(), data: productPatch }))
      .mutation(async ({ input }) => {
        const data = input.data.handle ? { ...input.data, handle: await resolveUniqueProductHandle(input.data.handle, input.id) } : input.data;
        await ensureUniquePersonalCodes(data, getPersonalProductBySku, getPersonalProductByBarcode, input.id);
        return updatePersonalProduct(input.id, normalizeProductPatch(data));
      }),
    bulkGenerateCodes: adminProcedure
      .input(z.object({ ids: z.array(z.number().int().positive()).min(1).max(200), overwriteExisting: z.boolean().default(false) }))
      .mutation(({ input }) => generatePersonalProductCodesForIds(input.ids, input.overwriteExisting)),
    seedDemo: adminProcedure.mutation(() => seedDemoProductsForCategories()),
    remove: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ input }) => deletePersonalProduct(input.id)),
  }),
});

export type PersonalRouter = typeof personalRouter;
