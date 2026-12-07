import { once } from "node:events";
import type { Server } from "node:http";
import cookieParser from "cookie-parser";
import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/db.js", () => ({
  prisma: { user: { findUnique: vi.fn(), findMany: vi.fn() } },
}));

import { prisma } from "../src/db.js";
import type { UserRole } from "../src/generated/prisma/client.js";
import userRoutes from "../src/routes/user.routes.js";
import { createToken } from "../src/utils/jwt.js";

describe("GET /api/users/technicians/workload", () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    const app = express();
    app.use(cookieParser());
    app.use("/api/users", userRoutes);

    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Testni strežnik nima naslova TCP.");
    }
    url = `http://127.0.0.1:${address.port}/api/users/technicians/workload`;
  });

  afterAll(async () => {
    if (!server?.listening) return;
    server.close();
    await once(server, "close");
  });

  beforeEach(() => {
    vi.resetAllMocks();
  });

  function fetchWorkload(role: UserRole) {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 7,
      fullName: "Testni uporabnik",
      email: "test@fixdesk.local",
      passwordHash: "",
      role,
      isActive: true,
      createdAt: new Date(0),
    });

    return fetch(url, { headers: { Cookie: `token=${createToken(7, role)}` } });
  }

  it("šteje samo nedokončane dodeljene zahtevke aktivnih tehnikov in vključi ničle", async () => {
    vi.mocked(prisma.user.findMany).mockResolvedValue([
      { id: 1, fullName: "Ana Novak", _count: { assignedTickets: 2 } },
      { id: 2, fullName: "Tine Kralj", _count: { assignedTickets: 0 } },
    ] as never);

    const response = await fetchWorkload("ADMIN");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([
      { id: 1, fullName: "Ana Novak", activeTicketCount: 2 },
      { id: 2, fullName: "Tine Kralj", activeTicketCount: 0 },
    ]);
    expect(prisma.user.findMany).toHaveBeenCalledExactlyOnceWith({
      where: { role: "TECHNICIAN", isActive: true },
      select: {
        id: true,
        fullName: true,
        _count: {
          select: {
            assignedTickets: { where: { status: { in: ["OPEN", "IN_PROGRESS"] } } },
          },
        },
      },
      orderBy: [{ fullName: "asc" }, { id: "asc" }],
    });
  });

  it("vrne prazen seznam, če ni aktivnih tehnikov", async () => {
    vi.mocked(prisma.user.findMany).mockResolvedValue([]);

    const response = await fetchWorkload("ADMIN");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it.each(["EMPLOYEE", "TECHNICIAN"] as const)("vlogi %s zavrne dostop", async (role) => {
    const response = await fetchWorkload(role);

    expect(response.status).toBe(403);
    expect(prisma.user.findMany).not.toHaveBeenCalled();
  });

  it("brez prijave zavrne dostop", async () => {
    const response = await fetch(url);

    expect(response.status).toBe(401);
    expect(prisma.user.findMany).not.toHaveBeenCalled();
  });
});
