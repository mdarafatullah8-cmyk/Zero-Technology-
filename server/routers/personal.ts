import { z } from "zod";
import {
  createPersonalCategory,
  createPersonalProduct,
  deletePersonalCategory,
  deletePersonalProduct,
  getPersonalProductByHandle,
  getStoreSettings,
  listPersonalCategories,
  listPersonalProducts,
  setStoreCommerceMode,
  updatePersonalCategory,
  updatePersonalProduct,
} from "../db";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";

const categoryInput = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(1000).optional(),
});

const productInput = z.object({
  title: z.string().trim().min(1).max(255),
  handle: z.string().trim().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(5000).optional(),
  priceCents: z.number().int().min(0).max(100_000_000),
  currency: z.string().trim().length(3).transform(value => value.toUpperCase()),
  imageUrl: z.string().trim().url().optional().or(z.literal("")),
  categoryId: z.number().int().positive().nullable().optional(),
  inventory: z.number().int().min(0).max(1_000_000),
  available: z.boolean(),
  warranty: z.string().trim().max(120).optional(),
});

const categoryPatch = categoryInput.partial();
const productPatch = productInput.partial();

type ProductInput = z.infer<typeof productInput>;
type ProductPatch = z.infer<typeof productPatch>;

function normalizeProduct(input: ProductInput) {
  return {
    ...input,
    available: input.available ? 1 : 0,
    imageUrl: input.imageUrl || null,
    description: input.description || null,
    warranty: input.warranty || null,
  };
}

function normalizeProductPatch(input: ProductPatch) {
  const { available, imageUrl, description, warranty, ...rest } = input;
  return {
    ...rest,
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
  products: router({
    list: publicProcedure
      .input(z.object({ categoryId: z.number().int().positive().optional() }).optional())
      .query(({ input }) => listPersonalProducts(input?.categoryId)),
    byHandle: publicProcedure
      .input(z.object({ handle: z.string().min(1) }))
      .query(({ input }) => getPersonalProductByHandle(input.handle)),
    create: adminProcedure.input(productInput).mutation(({ input }) =>
      createPersonalProduct(normalizeProduct(input))
    ),
    update: adminProcedure
      .input(z.object({ id: z.number().int().positive(), data: productPatch }))
      .mutation(({ input }) => updatePersonalProduct(input.id, normalizeProductPatch(input.data))),
    remove: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ input }) => deletePersonalProduct(input.id)),
  }),
});

export type PersonalRouter = typeof personalRouter;
