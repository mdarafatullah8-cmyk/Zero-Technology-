import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  createPersonalCategory,
  createPersonalProduct,
  createPersonalOrder,
  deletePersonalCategory,
  deletePersonalProduct,
  getPersonalProductByHandle,
  getPersonalProductBySku,
  getPersonalProductByBarcode,
  generateUniquePersonalIdentifiers,
  generatePersonalProductCodesForIds,
  getStoreSettings,
  removeStoreBrandLogo,
  setStoreBrandLogo,
  listPersonalCategories,
  listPersonalProducts,
  setStoreCommerceMode,
  updatePersonalCategory,
  updatePersonalProduct,
  listPersonalOrders,
  updatePersonalOrderStatus,
  updateStoreBrandLogo,
  updateStoreBranding,
} from "../db";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";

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
  paymentMethod: z.enum(["bkash", "nagad", "rocket", "cod"]),
  items: z.array(orderItemSchema).min(1).max(50),
  totalCents: z.number().int().positive(),
  currency: z.string().length(3),
});

const categoryPatch = categoryInput.partial();
const productPatch = productInput.partial();

type ProductInput = z.infer<typeof productInput>;
type ProductPatch = z.infer<typeof productPatch>;
type CodeRecord = { id: number } | undefined;

export async function ensureUniquePersonalCodes(values: { sku?: string | null; barcode?: string | null }, findSku: (value: string) => Promise<CodeRecord>, findBarcode: (value: string) => Promise<CodeRecord>, ignoreId?: number) {
  if (values.sku) { const existing = await findSku(values.sku); if (existing && existing.id !== ignoreId) throw new TRPCError({ code: "CONFLICT", message: "SKU already exists." }); }
  if (values.barcode) { const existing = await findBarcode(values.barcode); if (existing && existing.id !== ignoreId) throw new TRPCError({ code: "CONFLICT", message: "Barcode already exists." }); }
}

function normalizeProduct(input: ProductInput) {
  const { gallery, specifications, variants, sizes, colors, variantInventory, details, available, imageUrl, description, descriptionBn, descriptionPl, warranty, brand, sku, barcode, titleBn, titlePl, saleStartsAt, saleEndsAt, autoGenerateCodes: _autoGenerateCodes, ...rest } = input;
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
  const { gallery, specifications, variants, sizes, colors, variantInventory, details, available, imageUrl, description, descriptionBn, descriptionPl, warranty, brand, sku, barcode, titleBn, titlePl, saleStartsAt, saleEndsAt, autoGenerateCodes: _autoGenerateCodes, ...rest } = input;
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
    brandLogo: router({
      upload: adminProcedure.input(z.object({
        fileName: z.string().trim().min(1).max(180),
        contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]),
        dataBase64: z.string().min(100).max(12_000_000),
        alt: z.string().trim().max(255).optional(),
      })).mutation(async ({ input, ctx }) => {
        const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
        const uploaded = await storagePut(`store-branding/${ctx.user.id}/${Date.now()}-${safeName}`, Buffer.from(input.dataBase64, "base64"), input.contentType);
        await setStoreBrandLogo({ brandLogoUrl: uploaded.url, brandLogoKey: uploaded.key, brandLogoAlt: input.alt?.trim() || "TSL logo", brandLogoVisible: 1 });
        return uploaded;
      }),
      update: adminProcedure.input(z.object({ alt: z.string().trim().max(255), visible: z.boolean() })).mutation(({ input }) => updateStoreBrandLogo({ brandLogoAlt: input.alt || "TSL logo", brandLogoVisible: input.visible ? 1 : 0 })),
      remove: adminProcedure.mutation(() => removeStoreBrandLogo()),
    }),
    branding: router({
      update: adminProcedure.input(z.object({ siteTitle: z.string().trim().min(1).max(255) })).mutation(({ input }) => updateStoreBranding({ siteTitle: input.siteTitle })),
      upload: adminProcedure.input(z.object({
        assetType: z.enum(["favicon", "appIcon192", "appIcon512"]),
        fileName: z.string().trim().min(1).max(180),
        contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]),
        dataBase64: z.string().min(100).max(12_000_000),
      })).mutation(async ({ input, ctx }) => {
        const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
        const uploaded = await storagePut(`store-branding/${ctx.user.id}/${input.assetType}-${Date.now()}-${safeName}`, Buffer.from(input.dataBase64, "base64"), input.contentType);
        const urlField = input.assetType === "favicon" ? "faviconUrl" : input.assetType === "appIcon192" ? "appIcon192Url" : "appIcon512Url";
        const keyField = input.assetType === "favicon" ? "faviconKey" : input.assetType === "appIcon192" ? "appIcon192Key" : "appIcon512Key";
        await updateStoreBranding({ [urlField]: uploaded.url, [keyField]: uploaded.key });
        return uploaded;
      }),
    }),
  }),
  categories: router({
    list: publicProcedure.query(() => listPersonalCategories()),
    create: adminProcedure.input(categoryInput).mutation(({ input }) => createPersonalCategory(input)),
    update: adminProcedure
      .input(z.object({ id: z.number().int().positive(), data: categoryPatch }))
      .mutation(({ input }) => updatePersonalCategory(input.id, input.data)),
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
        paymentMethod: input.paymentMethod,
        itemsJson: JSON.stringify(input.items),
        totalCents: input.totalCents,
        currency: input.currency,
        status: "new",
      })
    ),
    list: adminProcedure.query(() => listPersonalOrders()),
    updateStatus: adminProcedure
      .input(z.object({ id: z.number().int().positive(), status: z.enum(["new", "processing", "completed", "cancelled"]) }))
      .mutation(({ input }) => updatePersonalOrderStatus(input.id, input.status)),
  }),
  media: router({
    upload: adminProcedure.input(z.object({
      fileName: z.string().trim().min(1).max(180),
      contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm", "video/quicktime"]),
      dataBase64: z.string().min(100).max(30_000_000),
    })).mutation(async ({ input, ctx }) => {
      const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
      const data = Buffer.from(input.dataBase64, "base64");
      const uploaded = await storagePut(`personal-catalog/${ctx.user.id}/${Date.now()}-${safeName}`, data, input.contentType);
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
      const completeInput = { ...input, sku: input.autoGenerateCodes ? generated.sku : (input.sku || generated.sku), barcode: input.autoGenerateCodes ? generated.barcode : (input.barcode || generated.barcode) };
      await ensureUniquePersonalCodes(completeInput, getPersonalProductBySku, getPersonalProductByBarcode);
      return createPersonalProduct(normalizeProduct(completeInput));
    }),
    update: adminProcedure
      .input(z.object({ id: z.number().int().positive(), data: productPatch }))
      .mutation(async ({ input }) => {
        await ensureUniquePersonalCodes(input.data, getPersonalProductBySku, getPersonalProductByBarcode, input.id);
        return updatePersonalProduct(input.id, normalizeProductPatch(input.data));
      }),
    bulkGenerateCodes: adminProcedure
      .input(z.object({ ids: z.array(z.number().int().positive()).min(1).max(200), overwriteExisting: z.boolean().default(false) }))
      .mutation(({ input }) => generatePersonalProductCodesForIds(input.ids, input.overwriteExisting)),
    remove: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ input }) => deletePersonalProduct(input.id)),
  }),
});

export type PersonalRouter = typeof personalRouter;
