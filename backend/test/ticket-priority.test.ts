import { once } from "node:events";
import type { Server } from "node:http";
import cookieParser from "cookie-parser";
import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/db.js", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(async () => ({ id: 1, role: "EMPLOYEE", isActive: true })),
    },
    category: { findUnique: vi.fn(async () => ({ id: 2 })) },
    ticket: { create: vi.fn(async ({ data }) => ({ id: 3, ...data })) },
  },
}));

import { prisma } from "../src/db.js";
import ticketRoutes from "../src/routes/ticket.routes.js";
import { createToken } from "../src/utils/jwt.js";

const ticketInput = {
  title: "Težava s tiskalnikom",
  description: "Tiskalnik se ne odziva.",
  categoryId: 2,
  impact: "MEDIUM",
  urgency: "MEDIUM",
};

describe("POST /api/tickets – določanje prioritete", () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    const app = express();
    app.use(express.json(), cookieParser());
    app.use("/api/tickets", ticketRoutes);

    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Testni strežnik nima naslova TCP.");
    }
    url = `http://127.0.0.1:${address.port}/api/tickets`;
  });

  afterAll(async () => {
    if (!server?.listening) return;
    server.close();
    await once(server, "close");
  });

  beforeEach(() => vi.clearAllMocks());

  function createTicket(overrides: Record<string, unknown>) {
    return fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `token=${createToken(1, "EMPLOYEE")}`,
      },
      body: JSON.stringify({ ...ticketInput, ...overrides }),
    });
  }

  it.each([
    ["LOW", "LOW", "LOW"],
    ["LOW", "MEDIUM", "LOW"],
    ["LOW", "HIGH", "MEDIUM"],
    ["MEDIUM", "LOW", "LOW"],
    ["MEDIUM", "MEDIUM", "MEDIUM"],
    ["MEDIUM", "HIGH", "HIGH"],
    ["HIGH", "LOW", "MEDIUM"],
    ["HIGH", "MEDIUM", "HIGH"],
    ["HIGH", "HIGH", "CRITICAL"],
  ])("pri vplivu %s in nujnosti %s shrani %s", async (impact, urgency, priority) => {
    const response = await createTicket({ impact, urgency });

    expect(response.status).toBe(201);
    expect(vi.mocked(prisma.ticket.create)).toHaveBeenCalledExactlyOnceWith({
      data: { ...ticketInput, impact, urgency, priority, createdBy: 1, status: "OPEN" },
    });
    expect(await response.json()).toMatchObject({ ticket: { priority } });
  });

  it("pred ročno poslano prioriteto uporabi matriko", async () => {
    const response = await createTicket({ impact: "LOW", urgency: "LOW", priority: "CRITICAL" });

    expect(response.status).toBe(201);
    expect(vi.mocked(prisma.ticket.create)).toHaveBeenCalledWith({
      data: expect.objectContaining({ priority: "LOW" }),
    });
    expect(await response.json()).toMatchObject({ ticket: { priority: "LOW" } });
  });

  it.each([
    { impact: "CRITICAL" },
    { urgency: "high" },
    { impact: undefined },
    { urgency: null },
  ])("zavrne neveljavno ali manjkajočo stopnjo %j", async (overrides) => {
    const response = await createTicket(overrides);

    expect(response.status).toBe(400);
    expect(vi.mocked(prisma.category.findUnique)).not.toHaveBeenCalled();
    expect(vi.mocked(prisma.ticket.create)).not.toHaveBeenCalled();
  });
});
