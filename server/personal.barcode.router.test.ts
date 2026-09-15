import { describe, expect, it, vi } from "vitest";

vi.mock("./db", async () => {
  const actual = await vi.importActual<typeof import("./db")>("./db");
  return {
    ...actual,
    getPersonalProductBySku: vi.fn(async (value: string) => value === "DUP-SKU" ? { id: 22 } : undefined),
    getPersonalProductByBarcode: vi.fn(async (value: string) => value === "DUP-BARCODE" ? { id: 23 } : undefined),
    createPersonalProduct: vi.fn(async () => undefined),
    updatePersonalProduct: vi.fn(async () => undefined),
    generatePersonalProductCodesForIds: vi.fn(async (ids: number[], overwriteExisting: boolean) => ids.map(id => ({ id, title: `Product ${id}`, sku: `SKU-${id}`, barcode: `BAR-${id}`, overwriteExisting }))),
  };
});

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function adminContext(): TrpcContext {
  return {
    user: { id: 1, openId: "admin-barcode-test", email: "admin@example.com", name: "Admin", loginMethod: "test", role: "admin", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const productInput = { title: "Barcode test product", handle: "barcode-test-product", priceCents: 1000, currency: "PLN", inventory: 1, available: true };

describe("Personal product barcode conflicts", () => {
  it("rejects duplicate SKU through the create caller", async () => {
    const caller = appRouter.createCaller(adminContext());
    await expect(caller.personal.products.create({ ...productInput, sku: "DUP-SKU", barcode: "UNIQUE-BARCODE" })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("rejects duplicate barcode through the update caller", async () => {
    const caller = appRouter.createCaller(adminContext());
    await expect(caller.personal.products.update({ id: 44, data: { barcode: "DUP-BARCODE" } })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("delegates selected products to the owner-only bulk generator", async () => {
    const caller = appRouter.createCaller(adminContext());
    await expect(caller.personal.products.bulkGenerateCodes({ ids: [4, 9], overwriteExisting: true })).resolves.toEqual([
      { id: 4, title: "Product 4", sku: "SKU-4", barcode: "BAR-4", overwriteExisting: true },
      { id: 9, title: "Product 9", sku: "SKU-9", barcode: "BAR-9", overwriteExisting: true },
    ]);
  });
});
