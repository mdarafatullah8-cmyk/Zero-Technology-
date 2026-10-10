import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getStoreSettings: vi.fn(),
  setStoreCommerceMode: vi.fn(),
  setStoreBrandLogo: vi.fn(),
  updateStoreBrandLogo: vi.fn(),
  removeStoreBrandLogo: vi.fn(),
  updateStoreBranding: vi.fn(),
  createPersonalCategory: vi.fn(),
  createPersonalProduct: vi.fn(),
  createPersonalOrder: vi.fn(),
  deletePersonalCategory: vi.fn(),
  deletePersonalProduct: vi.fn(),
  getPersonalProductByHandle: vi.fn(),
  listPersonalCategories: vi.fn(),
  listPersonalProducts: vi.fn(),
  updatePersonalCategory: vi.fn(),
  updatePersonalProduct: vi.fn(),
  listPersonalOrders: vi.fn(),
  updatePersonalOrderStatus: vi.fn(),
}));

vi.mock("./db", () => mocks);

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const anonymousContext = { user: null, req: {} as TrpcContext["req"], res: {} as TrpcContext["res"] } as TrpcContext;
const owner = { id: 1, openId: "owner", name: "Owner", email: "owner@example.com", role: "admin" as const, loginMethod: "test", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() };

describe("storefront mode behavior", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reads the Shopify mode from the shared setting", async () => {
    mocks.getStoreSettings.mockResolvedValue({ id: 1, commerceMode: "shopify", updatedAt: new Date() });
    await expect(appRouter.createCaller(anonymousContext).personal.settings.get()).resolves.toMatchObject({ commerceMode: "shopify" });
  });

  it("persists and reads personal mode after the owner changes the selector", async () => {
    mocks.getStoreSettings.mockResolvedValue({ id: 1, commerceMode: "personal", updatedAt: new Date() });
    const caller = appRouter.createCaller({ ...anonymousContext, user: owner });
    await caller.personal.settings.setMode({ commerceMode: "personal" });
    expect(mocks.setStoreCommerceMode).toHaveBeenCalledWith("personal");
    await expect(caller.personal.settings.get()).resolves.toMatchObject({ commerceMode: "personal" });
  });

  it("keeps brand-logo controls owner-only and persists visibility metadata", async () => {
    await expect(appRouter.createCaller(anonymousContext).personal.settings.brandLogo.remove()).rejects.toMatchObject({ code: "FORBIDDEN" });
    const caller = appRouter.createCaller({ ...anonymousContext, user: owner });
    await caller.personal.settings.brandLogo.update({ alt: "PC-TECH logo", visible: false });
    expect(mocks.updateStoreBrandLogo).toHaveBeenCalledWith({ brandLogoAlt: "PC-TECH logo", brandLogoVisible: 0 });
  });
});
