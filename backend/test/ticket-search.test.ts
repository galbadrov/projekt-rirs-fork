import { once } from "node:events";
import type { Server } from "node:http";
import cookieParser from "cookie-parser";
import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/db.js", () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    ticket: { findMany: vi.fn() },
  },
}));

import { prisma } from "../src/db.js";
import type { UserRole } from "../src/generated/prisma/client.js";
import ticketRoutes from "../src/routes/ticket.routes.js";
import { createToken } from "../src/utils/jwt.js";

const userId = 7;

describe("GET /api/tickets – iskanje", () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    const app = express();
    app.use(cookieParser());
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

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(prisma.ticket.findMany).mockResolvedValue([]);
  });

  function searchTickets(query: string, role: UserRole = "ADMIN") {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: userId,
      fullName: "Testni uporabnik",
      email: "test@fixdesk.local",
      passwordHash: "",
      role,
      isActive: true,
      createdAt: new Date(0),
    });

    return fetch(`${url}?${query}`, {
      headers: { Cookie: `token=${createToken(userId, role)}` },
    });
  }

  it.each(["42", "#42", "  #42  "])("poizvedbo %j obravnava kot natančni ID", async (q) => {
    const response = await searchTickets(new URLSearchParams({ q }).toString());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
    expect(prisma.ticket.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ where: { id: 42 } }),
    );
  });

  it.each(["0", "#2147483648", "999999999999999999999"])(
    "za nedosegljiv ID %s vrne prazen seznam brez poizvedbe",
    async (q) => {
      const response = await searchTickets(new URLSearchParams({ q }).toString());

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([]);
      expect(prisma.ticket.findMany).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["ADMIN", {}],
    ["EMPLOYEE", { createdBy: userId }],
    ["TECHNICIAN", { assignedTo: userId }],
  ] as const)("za %s združi besedilo, pravice, status in prioriteto", async (role, scope) => {
    const query = new URLSearchParams({ q: " VPN%_\\ ", status: "OPEN", priority: "HIGH" });
    const response = await searchTickets(query.toString(), role);
    const text = { contains: "VPN\\%\\_\\\\", mode: "insensitive" };

    expect(response.status).toBe(200);
    expect(prisma.ticket.findMany).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      where: {
        ...scope,
        status: "OPEN",
        priority: "HIGH",
        OR: [{ title: text }, { description: text }],
      },
      orderBy: { createdAt: "desc" },
    }));
  });

  it.each(["status=OPEN", "status=OPEN&q=", "status=OPEN&q=%20%20"])(
    "ohrani filtriranje brez poizvedbe pri %s",
    async (query) => {
      const response = await searchTickets(query, "EMPLOYEE");

      expect(response.status).toBe(200);
      expect(prisma.ticket.findMany).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ where: { createdBy: userId, status: "OPEN" } }),
      );
    },
  );

  it.each(["q=ena&q=dve", "q=%00", `q=${"a".repeat(201)}`])(
    "zavrne neveljaven iskalni parameter",
    async (query) => {
      const response = await searchTickets(query);

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ message: "Invalid filters" });
      expect(prisma.ticket.findMany).not.toHaveBeenCalled();
    },
  );

  it("brez prijave ne razkrije rezultatov", async () => {
    const response = await fetch(`${url}?q=42`);

    expect(response.status).toBe(401);
    expect(prisma.ticket.findMany).not.toHaveBeenCalled();
  });
});
