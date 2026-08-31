import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function contextFor(role: "admin" | "user"): TrpcContext {
  return {
    user: {
      id: role === "admin" ? 1 : 2,
      openId: `${role}-test-user`,
      email: `${role}@example.com`,
      name: role === "admin" ? "Owner" : "Customer",
      loginMethod: "test",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("personal catalog authorization", () => {
  it("blocks regular users from changing storefront mode", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.personal.settings.setMode({ commerceMode: "personal" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("blocks regular users from creating personal products", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.personal.products.create({
      title: "Unauthorized item",
      handle: "unauthorized-item",
      priceCents: 100,
      currency: "PLN",
      inventory: 1,
      available: true,
    })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

});
