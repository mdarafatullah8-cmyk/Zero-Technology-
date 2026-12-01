import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createPersonalOrder: vi.fn(),
  listPersonalOrdersByEmail: vi.fn(),
  getUserByOpenId: vi.fn(),
  updateUserProfile: vi.fn(),
  updatePersonalOrderStatus: vi.fn(),
  getStoreSettings: vi.fn(),
}));

vi.mock("./db", () => ({
  ...mocks,
  createPersonalCategory: vi.fn(), createPersonalProduct: vi.fn(), createPersonalOrder: mocks.createPersonalOrder,
  deletePersonalCategory: vi.fn(), deletePersonalProduct: vi.fn(), getPersonalProductByHandle: vi.fn(),
  listPersonalCategories: vi.fn(), listPersonalProducts: vi.fn(), setStoreCommerceMode: vi.fn(),
  updatePersonalCategory: vi.fn(), updatePersonalProduct: vi.fn(), listPersonalOrders: vi.fn(),
  listPersonalOrdersByEmail: mocks.listPersonalOrdersByEmail, getUserByOpenId: mocks.getUserByOpenId, updateUserProfile: mocks.updateUserProfile,
  updatePersonalOrderStatus: mocks.updatePersonalOrderStatus,
}));

import { appRouter } from "./routers";

const context = { user: null, req: {} as any, res: {} as any };
const ownerContext = { ...context, user: { id: 1, openId: "owner", name: "Owner", email: "owner@example.com", role: "admin" as const, loginMethod: "test", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() } };
const buyerContext = { ...context, user: { id: 2, openId: "buyer", name: "Buyer", email: "buyer@example.com", role: "user" as const, loginMethod: "google", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() } };

describe("personal checkout orders", () => {
  beforeEach(() => vi.clearAllMocks());

  it("maps a personal cart into a local order without Shopify calls", async () => {
    mocks.createPersonalOrder.mockResolvedValue("ORD-TEST");
    const result = await appRouter.createCaller(context).personal.orders.create({
      customerName: "New Customer", email: "customer@example.com", phone: "+8801700000000",
      address: "Main Road", city: "Feni", zipCode: "3900", paymentMethod: "cod",
      deliveryInstructions: "Call before delivery",
      items: [{ productTitle: "Charger", variantTitle: "Default Title", quantity: 1, unitPrice: { amount: "18.99", currencyCode: "PLN" }, lineTotal: { amount: "18.99", currencyCode: "PLN" } }],
      totalCents: 1899, currency: "PLN",
    });
    expect(result).toBe("ORD-TEST");
    expect(mocks.createPersonalOrder).toHaveBeenCalledWith(expect.objectContaining({ customerName: "New Customer", totalCents: 1899, deliveryInstructions: "Call before delivery", status: "new" }));
  });

  it("lets the owner update local order status", async () => {
    await appRouter.createCaller(ownerContext).personal.orders.updateStatus({ id: 11, status: "processing" });
    expect(mocks.updatePersonalOrderStatus).toHaveBeenCalledWith(11, "processing");
  });

  it("returns only the signed-in buyer's orders", async () => {
    mocks.listPersonalOrdersByEmail.mockResolvedValue([{ id: 3, orderNumber: "ORD-3" }]);
    const result = await appRouter.createCaller(buyerContext).personal.orders.mine();
    expect(result).toEqual([{ id: 3, orderNumber: "ORD-3" }]);
    expect(mocks.listPersonalOrdersByEmail).toHaveBeenCalledWith("buyer@example.com");
  });

  it("reads and saves buyer phone and delivery addresses", async () => {
    mocks.getUserByOpenId.mockResolvedValue({ phone: "+8801700000000", deliveryAddressesJson: JSON.stringify([{ id: "home", label: "Home", address: "Main Road", city: "Feni", zipCode: "3900", instructions: "Call before delivery" }]) });
    const caller = appRouter.createCaller(buyerContext);
    await expect(caller.personal.profile.get()).resolves.toEqual({ phone: "+8801700000000", addresses: [{ id: "home", label: "Home", address: "Main Road", city: "Feni", zipCode: "3900", instructions: "Call before delivery" }] });
    await caller.personal.profile.update({ phone: "+8801800000000", addresses: [{ id: "office", label: "Office", address: "College Road", city: "Feni", zipCode: "3900", instructions: "Leave at reception" }] });
    expect(mocks.updateUserProfile).toHaveBeenCalledWith("buyer", { phone: "+8801800000000", deliveryAddressesJson: JSON.stringify([{ id: "office", label: "Office", address: "College Road", city: "Feni", zipCode: "3900", instructions: "Leave at reception" }]) });
  });
});
